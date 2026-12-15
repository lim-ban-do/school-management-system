import { NextRequest, NextResponse } from 'next/server';
import {
  isSupabaseConfigured,
  readSchoolDbFromServer,
  testSupabaseConnection,
  writeSchoolDbToServer,
} from '@/lib/supabaseServer';
import { sanitizeProfilesForClient, verifySessionToken } from '@/lib/authServer';
import type { SchoolDbData } from '@/lib/db';

const WRITABLE_TABLES = new Set([
  'students',
  'staff',
  'classes',
  'subjects',
  'class_subjects',
  'enrollments',
  'attendance',
  'course_results',
  'published_results',
  'invoices',
  'payments',
  'timetable_lessons',
  'announcements',
]);

export async function GET(req: NextRequest) {
  const scope = req.nextUrl.searchParams.get('scope');
  const { mode, data, needsSchema, error } = await readSchoolDbFromServer();

  if (scope === 'public') {
    return NextResponse.json({
      mode,
      configured: isSupabaseConfigured(),
      branding: data.branding,
    });
  }

  const session = verifySessionToken(req.headers.get('authorization'));
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  return NextResponse.json({
    mode,
    configured: isSupabaseConfigured(),
    needsSchema: Boolean(needsSchema),
    error: error || undefined,
    db: {
      ...data,
      profiles: sanitizeProfilesForClient(data.profiles || [], false),
    },
  });
}

export async function PUT(req: NextRequest) {
  const session = verifySessionToken(req.headers.get('authorization'));
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }
  if (session.role === 'student' || session.role === 'parent') {
    return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const incoming = body?.db as SchoolDbData | undefined;
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
      return NextResponse.json({ error: 'Invalid database payload' }, { status: 400 });
    }

    const result = await writeSchoolDbToServer(incoming);
    return NextResponse.json({
      success: !result.error,
      mode: result.mode,
      configured: isSupabaseConfigured(),
      error: result.error,
      db: {
        ...result.data,
        profiles: sanitizeProfilesForClient(result.data.profiles || [], false),
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to save database' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = verifySessionToken(req.headers.get('authorization'));
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { action, table, data } = body || {};

    if (action === 'test') {
      if (session.role !== 'admin' && session.role !== 'headteacher') {
        return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
      }
      const status = await testSupabaseConnection();
      return NextResponse.json(status);
    }

    if (session.role === 'student' || session.role === 'parent') {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    if (typeof table !== 'string' || !WRITABLE_TABLES.has(table) || !data || typeof data !== 'object') {
      return NextResponse.json({ success: false, error: 'Invalid action or table' }, { status: 400 });
    }

    const current = await readSchoolDbFromServer();
    const db = structuredClone(current.data);
    const targetTable = (db as any)[table] as any[];

    if (action === 'insert') {
      const nextId = targetTable.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
      const newItem = { id: nextId, ...data };
      targetTable.push(newItem);
      const saved = await writeSchoolDbToServer(db);
      return NextResponse.json({
        success: !saved.error,
        item: newItem,
        db: { ...saved.data, profiles: sanitizeProfilesForClient(saved.data.profiles || [], false) },
      });
    }

    if (action === 'update') {
      const index = targetTable.findIndex((item: any) => item.id === data.id);
      if (index === -1) {
        return NextResponse.json({ success: false, error: 'Item not found' }, { status: 404 });
      }
      targetTable[index] = { ...targetTable[index], ...data };
      const saved = await writeSchoolDbToServer(db);
      return NextResponse.json({
        success: !saved.error,
        item: targetTable[index],
        db: { ...saved.data, profiles: sanitizeProfilesForClient(saved.data.profiles || [], false) },
      });
    }

    if (action === 'delete') {
      (db as any)[table] = targetTable.filter((item: any) => item.id !== data.id);
      const saved = await writeSchoolDbToServer(db);
      return NextResponse.json({
        success: !saved.error,
        db: { ...saved.data, profiles: sanitizeProfilesForClient(saved.data.profiles || [], false) },
      });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Server error' }, { status: 500 });
  }
}
