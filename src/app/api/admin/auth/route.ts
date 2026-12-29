import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionCookieValue,
  isAdminAuthorized,
  isPasscodeLockEnabled,
  setAdminPasscodeConfig,
  verifyAdminPasscode,
} from '@/lib/adminAuth';
import { isStorageWritable, READ_ONLY_SERVERLESS_MESSAGE } from '@/lib/cmsStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const lockEnabled = isPasscodeLockEnabled();
  const authorized = await isAdminAuthorized();
  const envManaged = Boolean(process.env.ADMIN_ACCESS_KEY?.trim());
  return NextResponse.json(
    { lockEnabled, authorized, envManaged },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    action?: 'login' | 'logout' | 'configure';
    passcode?: string | null;
  };

  if (body.action === 'logout') {
    const res = NextResponse.json({ ok: true, authorized: !isPasscodeLockEnabled() });
    res.cookies.delete(ADMIN_COOKIE_NAME);
    return res;
  }

  if (body.action === 'configure') {
    if (!(await isAdminAuthorized())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (process.env.ADMIN_ACCESS_KEY?.trim()) {
      return NextResponse.json(
        { error: 'Passcode is controlled via ADMIN_ACCESS_KEY environment variable.' },
        { status: 400 }
      );
    }
    if (!isStorageWritable()) {
      return NextResponse.json({ error: READ_ONLY_SERVERLESS_MESSAGE }, { status: 501 });
    }
    const nextState = setAdminPasscodeConfig(body.passcode ?? null);
    const res = NextResponse.json({ ok: true, lockEnabled: nextState.enabled });
    if (nextState.enabled) {
      res.cookies.set(ADMIN_COOKIE_NAME, createAdminSessionCookieValue(), {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      });
    } else {
      res.cookies.delete(ADMIN_COOKIE_NAME);
    }
    return res;
  }

  // Default login action
  const passcode = String(body.passcode ?? '');
  if (!verifyAdminPasscode(passcode)) {
    return NextResponse.json({ error: 'Invalid passcode' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true, authorized: true });
  res.cookies.set(ADMIN_COOKIE_NAME, createAdminSessionCookieValue(), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
