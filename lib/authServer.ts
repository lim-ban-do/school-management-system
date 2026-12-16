import crypto from 'node:crypto';
import type { Profile } from './db';

const globalForSecret = globalThis as unknown as { __smsSessionSecret?: string };

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  const serviceKey = [
    process.env.SUPABASE_SECRET_KEY?.trim(),
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  ].find((k) => Boolean(k) && !k!.startsWith('sb_publishable_'));
  if (serviceKey) {
    return crypto
      .createHmac('sha256', serviceKey)
      .update('sms-session-signing-key-v1')
      .digest('hex');
  }
  if (!globalForSecret.__smsSessionSecret) {
    globalForSecret.__smsSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalForSecret.__smsSessionSecret;
}

export interface SessionPayload {
  sub: string;
  role: Profile['role'];
  email: string;
  name: string;
  exp: number;
}

export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(plain: string, stored?: string): boolean {
  const target = stored || 'password123';
  if (target.startsWith('scrypt$')) {
    const parts = target.split('$');
    if (parts.length !== 3) return false;
    const [, salt, hex] = parts;
    const derived = crypto.scryptSync(plain, salt, 64);
    const expected = Buffer.from(hex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }
  // Constant-time compare for legacy/seeded passwords
  const a = Buffer.from(plain, 'utf8');
  const b = Buffer.from(target, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function signSessionToken(profile: Profile): string {
  const payload: SessionPayload = {
    sub: profile.id,
    role: profile.role,
    email: profile.email,
    name: profile.full_name,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(authHeader: string | null): SessionPayload | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;

  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!payload.sub || !payload.role || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function sanitizeProfilesForClient(profiles: Profile[], includePasswords = false): Profile[] {
  return profiles.map((p) => {
    if (includePasswords) return p;
    const { password: _omitted, ...safe } = p;
    return safe as Profile;
  });
}
