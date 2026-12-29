import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cookies } from 'next/headers';

const DATA_DIR = process.env.TNX_DATA_DIR?.trim()
  ? path.resolve(process.env.TNX_DATA_DIR.trim())
  : path.resolve(process.cwd(), 'data');
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');
export const ADMIN_COOKIE_NAME = 'tnx_admin_session';

interface StoredAuthConfig {
  enabled: boolean;
  salt: string;
  passwordHash: string;
  sessionSecret: string;
  updatedAt: string;
}

function getEnvPasscode(): string | null {
  const val = process.env.ADMIN_ACCESS_KEY?.trim();
  return val && val.length > 0 ? val : null;
}

function readStoredAuth(): StoredAuthConfig | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf-8');
    return JSON.parse(raw) as StoredAuthConfig;
  } catch {
    return null;
  }
}

function getOrCreateSecret(stored: StoredAuthConfig | null): string {
  if (stored?.sessionSecret) return stored.sessionSecret;
  if (process.env.ADMIN_SESSION_SECRET) return process.env.ADMIN_SESSION_SECRET;
  const fallbackSeed = `${process.cwd()}|${AUTH_FILE}`;
  return crypto.createHash('sha256').update(fallbackSeed).digest('hex');
}

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 32).toString('hex');
}

function signSessionToken(secret: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = String(exp);
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined, secret: string): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const exp = Number(payload);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'));
  } catch {
    return false;
  }
}

export function isPasscodeLockEnabled(): boolean {
  if (getEnvPasscode()) return true;
  const stored = readStoredAuth();
  return Boolean(stored?.enabled && stored.passwordHash && stored.salt);
}

export function verifyAdminPasscode(passcode: string): boolean {
  const envKey = getEnvPasscode();
  if (envKey) {
    try {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envKey);
      return a.length === b.length && crypto.timingSafeEqual(a, b);
    } catch {
      return false;
    }
  }
  const stored = readStoredAuth();
  if (!stored?.enabled) return true;
  const derived = hashPasscode(passcode, stored.salt);
  try {
    return crypto.timingSafeEqual(Buffer.from(derived, 'hex'), Buffer.from(stored.passwordHash, 'hex'));
  } catch {
    return false;
  }
}

export async function isAdminAuthorized(): Promise<boolean> {
  if (!isPasscodeLockEnabled()) return true;
  const stored = readStoredAuth();
  const secret = getOrCreateSecret(stored);
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token, secret);
}

export function createAdminSessionCookieValue(): string {
  const stored = readStoredAuth();
  const secret = getOrCreateSecret(stored);
  return signSessionToken(secret);
}

export function setAdminPasscodeConfig(passcode: string | null): { enabled: boolean } {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const existing = readStoredAuth();
  const sessionSecret = existing?.sessionSecret || crypto.randomBytes(32).toString('hex');

  if (!passcode || passcode.trim().length === 0) {
    const disabled: StoredAuthConfig = {
      enabled: false,
      salt: '',
      passwordHash: '',
      sessionSecret,
      updatedAt: new Date().toISOString(),
    };
    fs.writeFileSync(AUTH_FILE, JSON.stringify(disabled, null, 2));
    return { enabled: false };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPasscode(passcode.trim(), salt);
  const next: StoredAuthConfig = {
    enabled: true,
    salt,
    passwordHash,
    sessionSecret,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(AUTH_FILE, JSON.stringify(next, null, 2));
  return { enabled: true };
}
