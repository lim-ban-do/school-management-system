import { NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/db';

export async function GET() {
  const db = getDb();
  return NextResponse.json(db);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, table, data } = body;
    const db = getDb();

    if (action === 'insert' && db[table as keyof typeof db]) {
      const targetTable = db[table as keyof typeof db] as any[];
      const newItem = { id: Date.now(), ...data };
      targetTable.push(newItem);
      saveDb(db);
      return NextResponse.json({ success: true, item: newItem, db });
    }

    if (action === 'update' && db[table as keyof typeof db]) {
      const targetTable = db[table as keyof typeof db] as any[];
      const index = targetTable.findIndex((item: any) => item.id === data.id);
      if (index !== -1) {
        targetTable[index] = { ...targetTable[index], ...data };
        saveDb(db);
        return NextResponse.json({ success: true, item: targetTable[index], db });
      }
      return NextResponse.json({ success: false, error: 'Item not found' }, { status: 404 });
    }

    if (action === 'delete' && db[table as keyof typeof db]) {
      const targetTable = db[table as keyof typeof db] as any[];
      const filtered = targetTable.filter((item: any) => item.id !== data.id);
      (db as any)[table] = filtered;
      saveDb(db);
      return NextResponse.json({ success: true, db });
    }

    return NextResponse.json({ success: false, error: 'Invalid action or table' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
