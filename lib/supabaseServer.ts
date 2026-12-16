import crypto from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getServerDb, type SchoolDbData } from './db';
import { hashPassword } from './authServer';

function getSupabaseSecretKey(): string | undefined {
  const candidates = [
    process.env.SUPABASE_SECRET_KEY?.trim(),
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  ];
  return candidates.find((k) => Boolean(k) && !k!.startsWith('sb_publishable_'));
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.SUPABASE_URL?.trim();
  const key = getSupabaseSecretKey();
  return Boolean(url && key && url.startsWith('http'));
}

function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  const url = process.env.SUPABASE_URL!.trim();
  const serviceKey = getSupabaseSecretKey()!;
  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

// In-memory fallback store for server routes when Supabase is not yet configured
const globalStore = globalThis as unknown as { __localServerDb?: SchoolDbData };

function getMemoryFallbackDb(): SchoolDbData {
  if (!globalStore.__localServerDb) {
    globalStore.__localServerDb = structuredClone(getServerDb());
  }
  return globalStore.__localServerDb;
}

function setMemoryFallbackDb(data: SchoolDbData) {
  globalStore.__localServerDb = data;
}

function prepareServerDataWithHashedPasswords(data: SchoolDbData): SchoolDbData {
  const existing = data.profiles || [];
  return {
    ...data,
    profiles: existing.map((p) => ({
      ...p,
      password: p.password
        ? p.password.startsWith('scrypt$')
          ? p.password
          : hashPassword(p.password)
        : undefined,
    })),
  };
}

function mergePreservingExistingPasswords(incoming: SchoolDbData, current: SchoolDbData): SchoolDbData {
  const currentMap = new Map((current.profiles || []).map((p) => [p.id, p]));
  const mergedProfiles = (incoming.profiles || []).map((p) => {
    const prev = currentMap.get(p.id);
    if (p.password) {
      return {
        ...p,
        password: p.password.startsWith('scrypt$') ? p.password : hashPassword(p.password),
      };
    }
    return {
      ...p,
      password: prev?.password || hashPassword('password123'),
    };
  });
  return {
    ...incoming,
    profiles: mergedProfiles,
  };
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toRelationalUuid(id?: string | null): string | null {
  if (!id) return null;
  if (UUID_RE.test(id)) return id;
  const hex = crypto.createHash('sha256').update(id).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

async function syncProfilesTable(
  client: SupabaseClient,
  profiles: SchoolDbData['profiles']
): Promise<string[]> {
  const { data: authList } = await client.auth.admin.listUsers({ perPage: 1000 });
  const authByEmail = new Map(
    (authList?.users || []).map((u) => [String(u.email || '').toLowerCase(), u.id])
  );

  const { data: existingRows } = await client.from('profiles').select('id, email');
  const existingByEmail = new Map(
    (existingRows || []).map((r: any) => [String(r.email || '').toLowerCase(), r.id])
  );

  const roleFallbackOrder: Record<string, string[]> = {
    headteacher: ['headteacher', 'admin'],
    class_teacher: ['class_teacher', 'teacher', 'staff'],
    deputy_headteacher: ['deputy_headteacher', 'headteacher', 'admin'],
    librarian: ['librarian', 'staff', 'teacher'],
    registrar: ['registrar', 'staff', 'admin'],
    bursar: ['bursar', 'staff', 'admin'],
  };

  const keptProfileIds = new Set<string>();

  for (const p of profiles || []) {
    const emailKey = String(p.email || '').toLowerCase();
    if (!emailKey) continue;

    let rowId = authByEmail.get(emailKey) || existingByEmail.get(emailKey);
    if (!rowId) {
      const authPassword =
        p.password && !p.password.startsWith('scrypt$')
          ? p.password
          : crypto.randomBytes(16).toString('hex');
      const { data: created, error: createErr } = await client.auth.admin.createUser({
        email: p.email,
        password: authPassword,
        email_confirm: true,
        user_metadata: {
          full_name: p.full_name,
          role: p.role,
        },
      });
      if (!createErr && created?.user?.id) {
        rowId = created.user.id;
        authByEmail.set(emailKey, rowId);
      }
    }
    if (!rowId) continue;
    keptProfileIds.add(rowId);

    const candidates = roleFallbackOrder[p.role] || [p.role];
    for (const candidateRole of candidates) {
      const { error } = await client.from('profiles').upsert(
        {
          id: rowId,
          full_name: p.full_name,
          email: p.email,
          phone: p.phone || '',
          role: candidateRole,
          created_at: p.created_at || new Date().toISOString().split('T')[0],
        },
        { onConflict: 'id' }
      );
      if (!error) break;
      if (error.code !== '23514') break;
    }
  }

  return (existingRows || [])
    .map((r: any) => String(r.id))
    .filter((id) => !keptProfileIds.has(id));
}

interface NumberedSyncResult {
  idMap: Map<number, number>;
  staleIds: number[];
}

async function syncNumberedTable<T extends Record<string, any>>(
  client: SupabaseClient,
  table: string,
  items: T[],
  buildPayload: (item: T) => Record<string, any>,
  naturalKey: (row: Record<string, any>) => string
): Promise<NumberedSyncResult> {
  const idMap = new Map<number, number>();
  const { data: existingRows } = await client.from(table).select('*');
  const existingList = existingRows || [];

  if (!Array.isArray(items) || items.length === 0) {
    return {
      idMap,
      staleIds: existingList.map((r: any) => Number(r.id)),
    };
  }

  const rowsWithId = items.map((item) => ({
    id: Number(item.id),
    ...buildPayload(item),
  }));

  // First try direct upsert (works for standard BIGINT PRIMARY KEY tables)
  const { error: directErr } = await client.from(table).upsert(rowsWithId, { onConflict: 'id' });
  if (!directErr) {
    items.forEach((item) => idMap.set(Number(item.id), Number(item.id)));
    const kept = new Set(idMap.values());
    return {
      idMap,
      staleIds: existingList.map((r: any) => Number(r.id)).filter((id) => !kept.has(id)),
    };
  }

  // Fallback for GENERATED ALWAYS AS IDENTITY tables (428C9): match by natural key, update/insert without id
  const existingByKey = new Map<string, any>();
  for (const ex of existingList) {
    existingByKey.set(naturalKey(ex), ex);
  }

  for (const item of items) {
    const payload = buildPayload(item);
    const key = naturalKey(payload);
    const existing = existingByKey.get(key);

    if (existing) {
      await client.from(table).update(payload).eq('id', existing.id);
      idMap.set(Number(item.id), Number(existing.id));
    } else {
      const { data: inserted, error: insertErr } = await client
        .from(table)
        .insert(payload)
        .select('id')
        .maybeSingle();
      if (!insertErr && inserted?.id !== undefined) {
        idMap.set(Number(item.id), Number(inserted.id));
      }
    }
  }

  const kept = new Set(idMap.values());
  const staleIds = existingList.map((r: any) => Number(r.id)).filter((id) => !kept.has(id));
  return { idMap, staleIds };
}

async function syncTextKeyedTable(
  client: SupabaseClient,
  table: string,
  rows: Array<Record<string, any>>
) {
  try {
    const { data: existing } = await client.from(table).select('id');
    const currentIds = new Set(rows.map((r) => String(r.id)));
    const staleIds = (existing || [])
      .map((r: any) => String(r.id))
      .filter((id) => !currentIds.has(id));

    if (rows.length > 0) {
      await client.from(table).upsert(rows, { onConflict: 'id' });
    }
    if (staleIds.length > 0) {
      await client.from(table).delete().in('id', staleIds);
    }
  } catch {
    // Best-effort sync
  }
}

async function deleteStaleIds(client: SupabaseClient, table: string, staleIds: number[]) {
  if (!staleIds || staleIds.length === 0) return;
  try {
    await client.from(table).delete().in('id', staleIds);
  } catch {
    // Best-effort cleanup
  }
}

async function safeUpsertTable(client: SupabaseClient, table: string, rows: any[], onConflict = 'id') {
  if (!Array.isArray(rows) || rows.length === 0) return;
  try {
    await client.from(table).upsert(rows, { onConflict });
  } catch {
    // Best-effort sync
  }
}

async function syncRelationalTables(client: SupabaseClient, data: SchoolDbData) {
  await safeUpsertTable(client, 'school_branding', [
    {
      id: 1,
      school_name: data.branding?.schoolName || 'School Management System',
      logo_data_url: data.branding?.logoDataUrl || '',
      updated_at: new Date().toISOString(),
    },
  ]);

  const staleProfileIds = await syncProfilesTable(client, data.profiles || []);

  // Build resolved profile UUID map (respecting existing profile UUIDs by email)
  const { data: dbProfiles } = await client.from('profiles').select('id, email');
  const dbProfileIdByEmail = new Map(
    (dbProfiles || []).map((r: any) => [String(r.email || '').toLowerCase(), r.id])
  );
  const resolveProfileUuid = (appProfileId?: string | null): string | null => {
    if (!appProfileId) return null;
    const match = (data.profiles || []).find((p) => p.id === appProfileId);
    if (match) {
      const byEmail = dbProfileIdByEmail.get(match.email.toLowerCase());
      if (byEmail) return byEmail;
    }
    const candidate = toRelationalUuid(appProfileId);
    const existsInDb = (dbProfiles || []).some((r: any) => r.id === candidate);
    return existsInDb ? candidate : null;
  };

  const yearSync = await syncNumberedTable(
    client,
    'academic_years',
    data.academic_years || [],
    (y) => ({
      year_name: y.year_name,
      start_date: y.start_date,
      end_date: y.end_date,
      is_current: Boolean(y.is_current),
    }),
    (r) => String(r.year_name || '')
  );

  const termSync = await syncNumberedTable(
    client,
    'terms',
    data.terms || [],
    (t) => ({
      academic_year_id: yearSync.idMap.get(Number(t.academic_year_id)) || t.academic_year_id,
      term_number: t.term_number,
      term_name: t.term_name,
      start_date: t.start_date,
      end_date: t.end_date,
    }),
    (r) => `${r.academic_year_id}__${r.term_number}`
  );

  const classSync = await syncNumberedTable(
    client,
    'classes',
    data.classes || [],
    (c) => ({
      grade: c.grade,
      stream_name: c.stream_name,
      class_teacher_id: resolveProfileUuid(c.class_teacher_id),
    }),
    (r) => `${r.grade}__${r.stream_name}`
  );

  const subjectSync = await syncNumberedTable(
    client,
    'subjects',
    data.subjects || [],
    (s) => ({
      subject_name: s.subject_name,
      subject_code: s.subject_code,
    }),
    (r) => String(r.subject_code || '')
  );

  const csSync = await syncNumberedTable(
    client,
    'class_subjects',
    data.class_subjects || [],
    (cs) => ({
      class_id: classSync.idMap.get(Number(cs.class_id)) || cs.class_id,
      subject_id: subjectSync.idMap.get(Number(cs.subject_id)) || cs.subject_id,
      teacher_id: resolveProfileUuid(cs.teacher_id),
    }),
    (r) => `${r.class_id}__${r.subject_id}`
  );

  const staffSync = await syncNumberedTable(
    client,
    'staff',
    data.staff || [],
    (s) => ({
      profile_id: resolveProfileUuid(s.profile_id),
      employee_number: s.employee_number,
      job_title: s.job_title,
      department: s.department,
      employment_date: s.employment_date,
      status: s.status || 'active',
    }),
    (r) => String(r.employee_number || '')
  );

  const studentSync = await syncNumberedTable(
    client,
    'students',
    data.students || [],
    (s) => ({
      profile_id: resolveProfileUuid(s.profile_id),
      admission_number: s.admission_number,
      first_name: s.first_name,
      middle_name: s.middle_name || '',
      last_name: s.last_name,
      sex: s.sex,
      date_of_birth: s.date_of_birth || null,
      address: s.address || '',
      enrollment_date: s.enrollment_date || new Date().toISOString().split('T')[0],
      status: s.status || 'active',
    }),
    (r) => String(r.admission_number || '')
  );

  const guardianSync = await syncNumberedTable(
    client,
    'guardians',
    data.guardians || [],
    (g) => ({
      profile_id: resolveProfileUuid(g.profile_id),
      full_name: g.full_name,
      phone: g.phone || '',
      email: g.email || '',
      address: g.address || '',
      occupation: g.occupation || '',
    }),
    (r) => `${r.full_name}__${r.email || r.phone}`
  );

  // Sync student_guardians (including pruning removed pairs)
  const sgRows = (data.student_guardians || []).map((sg) => ({
    student_id: studentSync.idMap.get(Number(sg.student_id)) || sg.student_id,
    guardian_id: guardianSync.idMap.get(Number(sg.guardian_id)) || sg.guardian_id,
    relationship: sg.relationship,
    is_primary: sg.is_primary !== false,
  }));
  const { data: existingSg } = await client.from('student_guardians').select('student_id, guardian_id');
  const sgKeep = new Set(sgRows.map((r) => `${r.student_id}__${r.guardian_id}`));
  for (const ex of existingSg || []) {
    if (!sgKeep.has(`${ex.student_id}__${ex.guardian_id}`)) {
      await client
        .from('student_guardians')
        .delete()
        .eq('student_id', ex.student_id)
        .eq('guardian_id', ex.guardian_id);
    }
  }
  if (sgRows.length > 0) {
    await safeUpsertTable(client, 'student_guardians', sgRows, 'student_id,guardian_id');
  }

  const enrollmentSync = await syncNumberedTable(
    client,
    'enrollments',
    data.enrollments || [],
    (e) => ({
      student_id: studentSync.idMap.get(Number(e.student_id)) || e.student_id,
      academic_year_id: yearSync.idMap.get(Number(e.academic_year_id)) || e.academic_year_id,
      class_id: classSync.idMap.get(Number(e.class_id)) || e.class_id,
      enrollment_date: e.enrollment_date,
      status: e.status || 'enrolled',
    }),
    (r) => `${r.student_id}__${r.academic_year_id}__${r.class_id}`
  );

  const attendanceSync = await syncNumberedTable(
    client,
    'attendance',
    data.attendance || [],
    (a) => ({
      enrollment_id: enrollmentSync.idMap.get(Number(a.enrollment_id)) || a.enrollment_id,
      attendance_date: a.attendance_date,
      status: a.status,
      remarks: a.remarks || '',
    }),
    (r) => `${r.enrollment_id}__${r.attendance_date}`
  );

  const assessmentSync = await syncNumberedTable(
    client,
    'assessments',
    data.assessments || [],
    (a) => ({
      class_subject_id: csSync.idMap.get(Number(a.class_subject_id)) || a.class_subject_id,
      term_id: termSync.idMap.get(Number(a.term_id)) || a.term_id,
      assessment_name: a.assessment_name,
      assessment_type: a.assessment_type,
      maximum_score: a.maximum_score,
      assessment_date: a.assessment_date,
    }),
    (r) => `${r.class_subject_id}__${r.term_id}__${r.assessment_name}`
  );

  const assessmentResultSync = await syncNumberedTable(
    client,
    'assessment_results',
    data.assessment_results || [],
    (ar) => ({
      assessment_id: assessmentSync.idMap.get(Number(ar.assessment_id)) || ar.assessment_id,
      enrollment_id: enrollmentSync.idMap.get(Number(ar.enrollment_id)) || ar.enrollment_id,
      score: ar.score,
      remarks: ar.remarks || '',
    }),
    (r) => `${r.assessment_id}__${r.enrollment_id}`
  );

  await syncTextKeyedTable(client, 'course_results', data.course_results || []);
  await syncTextKeyedTable(client, 'published_results', data.published_results || []);

  const feeTypeSync = await syncNumberedTable(
    client,
    'fee_types',
    data.fee_types || [],
    (ft) => ({
      fee_name: ft.fee_name,
      description: ft.description || '',
    }),
    (r) => String(r.fee_name || '')
  );

  const invoiceSync = await syncNumberedTable(
    client,
    'invoices',
    data.invoices || [],
    (inv) => ({
      enrollment_id: enrollmentSync.idMap.get(Number(inv.enrollment_id)) || inv.enrollment_id,
      term_id: termSync.idMap.get(Number(inv.term_id)) || inv.term_id,
      invoice_number: inv.invoice_number,
      invoice_date: inv.invoice_date,
      due_date: inv.due_date,
      status: inv.status,
    }),
    (r) => String(r.invoice_number || '')
  );

  const invoiceItemSync = await syncNumberedTable(
    client,
    'invoice_items',
    data.invoice_items || [],
    (item) => ({
      invoice_id: invoiceSync.idMap.get(Number(item.invoice_id)) || item.invoice_id,
      fee_type_id: feeTypeSync.idMap.get(Number(item.fee_type_id)) || item.fee_type_id,
      description: item.description,
      amount: item.amount,
    }),
    (r) => `${r.invoice_id}__${r.fee_type_id}__${r.description}`
  );

  const paymentSync = await syncNumberedTable(
    client,
    'payments',
    data.payments || [],
    (p) => ({
      invoice_id: invoiceSync.idMap.get(Number(p.invoice_id)) || p.invoice_id,
      amount: p.amount,
      payment_method: p.payment_method,
      transaction_reference: p.transaction_reference,
      payment_date: p.payment_date,
      notes: p.notes || '',
    }),
    (r) => `${r.invoice_id}__${r.transaction_reference}`
  );

  const timetableSync = await syncNumberedTable(
    client,
    'timetable_lessons',
    data.timetable_lessons || [],
    (t) => ({
      class_subject_id: csSync.idMap.get(Number(t.class_subject_id)) || t.class_subject_id,
      day_of_week: t.day_of_week,
      start_time: t.start_time,
      end_time: t.end_time,
      room: t.room,
    }),
    (r) => `${r.class_subject_id}__${r.day_of_week}__${String(r.start_time).slice(0, 5)}`
  );

  const announcementSync = await syncNumberedTable(
    client,
    'announcements',
    data.announcements || [],
    (a) => ({
      title: a.title,
      message: a.message,
      audience: a.audience || 'all',
      published_by: resolveProfileUuid(a.published_by),
      published_at: a.published_at,
    }),
    (r) => `${r.title}__${String(r.published_at).slice(0, 10)}`
  );

  // Prune deleted rows in reverse dependency order
  await deleteStaleIds(client, 'announcements', announcementSync.staleIds);
  await deleteStaleIds(client, 'timetable_lessons', timetableSync.staleIds);
  await deleteStaleIds(client, 'payments', paymentSync.staleIds);
  await deleteStaleIds(client, 'invoice_items', invoiceItemSync.staleIds);
  await deleteStaleIds(client, 'invoices', invoiceSync.staleIds);
  await deleteStaleIds(client, 'fee_types', feeTypeSync.staleIds);
  await deleteStaleIds(client, 'assessment_results', assessmentResultSync.staleIds);
  await deleteStaleIds(client, 'assessments', assessmentSync.staleIds);
  await deleteStaleIds(client, 'attendance', attendanceSync.staleIds);
  await deleteStaleIds(client, 'enrollments', enrollmentSync.staleIds);
  await deleteStaleIds(client, 'guardians', guardianSync.staleIds);
  await deleteStaleIds(client, 'students', studentSync.staleIds);
  await deleteStaleIds(client, 'staff', staffSync.staleIds);
  await deleteStaleIds(client, 'class_subjects', csSync.staleIds);
  await deleteStaleIds(client, 'subjects', subjectSync.staleIds);
  await deleteStaleIds(client, 'classes', classSync.staleIds);
  await deleteStaleIds(client, 'terms', termSync.staleIds);
  await deleteStaleIds(client, 'academic_years', yearSync.staleIds);

  for (const staleUid of staleProfileIds) {
    try {
      await client.from('profiles').delete().eq('id', staleUid);
      await client.auth.admin.deleteUser(staleUid);
    } catch {
      // Best-effort profile cleanup
    }
  }
}

export async function readSchoolDbFromServer(): Promise<{
  mode: 'supabase' | 'local';
  data: SchoolDbData;
  needsSchema?: boolean;
  error?: string;
}> {
  const client = getSupabaseAdmin();
  if (!client) {
    return {
      mode: 'local',
      data: getMemoryFallbackDb(),
    };
  }

  try {
    const { data: stateRow, error } = await client
      .from('school_app_state')
      .select('data')
      .eq('id', 'primary')
      .maybeSingle();

    if (error) {
      // Table might not exist yet
      return {
        mode: 'supabase',
        data: getMemoryFallbackDb(),
        needsSchema:
          error.code === '42P01' ||
          error.code === 'PGRST205' ||
          error.message.includes('school_app_state'),
        error: error.message,
      };
    }

    if (stateRow?.data) {
      const defaults = getServerDb();
      const loaded: SchoolDbData = {
        ...defaults,
        ...(stateRow.data as Partial<SchoolDbData>),
        branding: {
          ...defaults.branding,
          ...((stateRow.data as any).branding || {}),
        },
      };
      return { mode: 'supabase', data: loaded };
    }

    // Check if profiles or students already exist in relational tables before seeding
    const defaults = prepareServerDataWithHashedPasswords(structuredClone(getServerDb()));
    const { data: existingProfiles } = await client.from('profiles').select('*');
    if (Array.isArray(existingProfiles) && existingProfiles.length > 0) {
      defaults.profiles = existingProfiles.map((p: any) => ({
        id: p.id,
        full_name: p.full_name,
        email: p.email,
        phone: p.phone || '',
        role: p.role,
        password: p.password_hash || hashPassword('password123'),
        is_active: p.is_active !== false,
        created_at: p.created_at || '2026-01-01',
      }));
    }

    await client.from('school_app_state').upsert({
      id: 'primary',
      data: defaults,
      updated_at: new Date().toISOString(),
    });
    await syncRelationalTables(client, defaults);

    return { mode: 'supabase', data: defaults };
  } catch (err: any) {
    return {
      mode: 'supabase',
      data: getMemoryFallbackDb(),
      error: err?.message || 'Failed to read from Supabase',
    };
  }
}

export async function writeSchoolDbToServer(incoming: SchoolDbData): Promise<{
  mode: 'supabase' | 'local';
  data: SchoolDbData;
  error?: string;
}> {
  const currentRes = await readSchoolDbFromServer();
  const merged = mergePreservingExistingPasswords(incoming, currentRes.data);

  const client = getSupabaseAdmin();
  if (!client) {
    setMemoryFallbackDb(merged);
    return { mode: 'local', data: merged };
  }

  try {
    const { data: existingState } = await client
      .from('school_app_state')
      .select('id')
      .eq('id', 'primary')
      .maybeSingle();

    const { error } = existingState
      ? await client
          .from('school_app_state')
          .update({
            data: merged,
            updated_at: new Date().toISOString(),
          })
          .eq('id', 'primary')
      : await client.from('school_app_state').insert({
          id: 'primary',
          data: merged,
          updated_at: new Date().toISOString(),
        });

    if (error) {
      return { mode: 'supabase', data: merged, error: error.message };
    }

    await syncRelationalTables(client, merged);
    setMemoryFallbackDb(merged);
    return { mode: 'supabase', data: merged };
  } catch (err: any) {
    return {
      mode: 'supabase',
      data: merged,
      error: err?.message || 'Failed to write to Supabase',
    };
  }
}

export async function testSupabaseConnection(): Promise<{
  configured: boolean;
  connected: boolean;
  needsSchema: boolean;
  message: string;
}> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      connected: false,
      needsSchema: false,
      message: 'SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) are not set in environment variables.',
    };
  }

  const client = getSupabaseAdmin()!;
  const { error } = await client.from('school_app_state').select('id').limit(1);
  if (error) {
    const missingTable =
      error.code === '42P01' ||
      error.code === 'PGRST205' ||
      error.message.includes('school_app_state');
    return {
      configured: true,
      connected: missingTable,
      needsSchema: missingTable,
      message: missingTable
        ? 'Connected to Supabase, but tables are not created yet. Run /supabase/schema.sql in Supabase SQL Editor.'
        : error.message,
    };
  }

  return {
    configured: true,
    connected: true,
    needsSchema: false,
    message: 'Connected to Supabase PostgreSQL successfully.',
  };
}
