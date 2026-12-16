import crypto from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getServerDb, type SchoolDbData } from './db';
import { hashPassword } from './authServer';

function getSupabaseSecretKey(): string | undefined {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    undefined
  );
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

async function safeUpsertTable(client: SupabaseClient, table: string, rows: any[], onConflict = 'id') {
  if (!Array.isArray(rows) || rows.length === 0) return;
  try {
    await client.from(table).upsert(rows, { onConflict });
  } catch {
    // Relational mirror is best-effort if the user created a subset of tables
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

  await safeUpsertTable(
    client,
    'profiles',
    (data.profiles || []).map((p) => ({
      id: toRelationalUuid(p.id),
      full_name: p.full_name,
      email: p.email,
      phone: p.phone || '',
      role: p.role,
      created_at: p.created_at || new Date().toISOString().split('T')[0],
    }))
  );

  await safeUpsertTable(client, 'academic_years', data.academic_years || []);
  await safeUpsertTable(client, 'terms', data.terms || []);
  await safeUpsertTable(
    client,
    'classes',
    (data.classes || []).map((c) => ({
      id: c.id,
      grade: c.grade,
      stream_name: c.stream_name,
      class_teacher_id: toRelationalUuid(c.class_teacher_id),
    }))
  );
  await safeUpsertTable(client, 'subjects', data.subjects || []);
  await safeUpsertTable(
    client,
    'class_subjects',
    (data.class_subjects || []).map((cs) => ({
      id: cs.id,
      class_id: cs.class_id,
      subject_id: cs.subject_id,
      teacher_id: toRelationalUuid(cs.teacher_id),
    }))
  );
  await safeUpsertTable(
    client,
    'staff',
    (data.staff || []).map((s) => ({
      id: s.id,
      profile_id: toRelationalUuid(s.profile_id),
      employee_number: s.employee_number,
      job_title: s.job_title,
      department: s.department,
      employment_date: s.employment_date,
      status: s.status || 'active',
    }))
  );
  await safeUpsertTable(
    client,
    'students',
    (data.students || []).map((s) => ({
      id: s.id,
      profile_id: toRelationalUuid(s.profile_id),
      admission_number: s.admission_number,
      first_name: s.first_name,
      middle_name: s.middle_name || '',
      last_name: s.last_name,
      sex: s.sex,
      date_of_birth: s.date_of_birth || null,
      address: s.address || '',
      enrollment_date: s.enrollment_date || new Date().toISOString().split('T')[0],
      status: s.status || 'active',
    }))
  );
  await safeUpsertTable(client, 'enrollments', data.enrollments || []);
  await safeUpsertTable(
    client,
    'attendance',
    (data.attendance || []).map((a) => ({
      id: a.id,
      enrollment_id: a.enrollment_id,
      attendance_date: a.attendance_date,
      status: a.status,
      remarks: a.remarks || '',
    }))
  );
  await safeUpsertTable(client, 'course_results', data.course_results || []);
  await safeUpsertTable(client, 'published_results', data.published_results || []);
  await safeUpsertTable(client, 'fee_types', data.fee_types || []);
  await safeUpsertTable(
    client,
    'invoices',
    (data.invoices || []).map((inv) => ({
      id: inv.id,
      enrollment_id: inv.enrollment_id,
      term_id: inv.term_id,
      invoice_number: inv.invoice_number,
      invoice_date: inv.invoice_date,
      due_date: inv.due_date,
      status: inv.status,
    }))
  );
  await safeUpsertTable(client, 'payments', data.payments || []);
  await safeUpsertTable(
    client,
    'timetable_lessons',
    (data.timetable_lessons || []).map((t) => ({
      id: t.id,
      class_subject_id: t.class_subject_id,
      day_of_week: t.day_of_week,
      start_time: t.start_time,
      end_time: t.end_time,
      room: t.room,
    }))
  );
  await safeUpsertTable(client, 'announcements', data.announcements || []);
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
    const { error } = await client.from('school_app_state').upsert({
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
