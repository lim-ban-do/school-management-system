import { NextRequest, NextResponse } from 'next/server';
import { readSchoolDbFromServer, isSupabaseConfigured } from '@/lib/supabaseServer';
import { sanitizeProfilesForClient, signSessionToken, verifyPassword } from '@/lib/authServer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = typeof body?.identifier === 'string' ? body.identifier.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!identifier || !password) {
      return NextResponse.json(
        { error: 'Please enter your username or email and password.' },
        { status: 400 }
      );
    }

    const { mode, data, needsSchema, error } = await readSchoolDbFromServer();
    const profiles = data.profiles || [];

    const matched = profiles.find(
      (p) =>
        p.email.toLowerCase() === identifier ||
        p.full_name.toLowerCase() === identifier ||
        p.role.toLowerCase() === identifier
    );

    if (!matched) {
      return NextResponse.json(
        { error: 'Account not found. Please check your username or email.' },
        { status: 401 }
      );
    }

    if (matched.is_active === false) {
      return NextResponse.json(
        { error: 'This account has been deactivated. Please contact the System Administrator.' },
        { status: 403 }
      );
    }

    if (!verifyPassword(password, matched.password)) {
      return NextResponse.json(
        { error: 'Incorrect password. Please try again.' },
        { status: 401 }
      );
    }

    const token = signSessionToken(matched);
    const { password: _omitted, ...safeProfile } = matched;

    return NextResponse.json({
      token,
      profile: safeProfile,
      mode,
      configured: isSupabaseConfigured(),
      needsSchema: Boolean(needsSchema),
      warning: error || undefined,
      db: {
        ...data,
        profiles: sanitizeProfilesForClient(profiles, false),
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to sign in right now. Please try again.' },
      { status: 500 }
    );
  }
}
