import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthorized } from '@/lib/adminAuth';
import {
  isStorageWritable,
  readCmsDb,
  readCmsDbPublic,
  READ_ONLY_SERVERLESS_MESSAGE,
  resetCmsDbToDefaults,
  writeCmsDb,
} from '@/lib/cmsStore';
import { CmsDatabase } from '@/types/site';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const scope = req.nextUrl.searchParams.get('scope');
  const authorized = await isAdminAuthorized();

  if (scope === 'admin' && authorized) {
    const full = await readCmsDb();
    return NextResponse.json(full, {
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const pub = await readCmsDbPublic();
  return NextResponse.json(pub, {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isStorageWritable()) {
    return NextResponse.json({ error: READ_ONLY_SERVERLESS_MESSAGE }, { status: 501 });
  }

  try {
    const payload = (await req.json()) as Partial<CmsDatabase>;
    const updated = await writeCmsDb(payload);
    return NextResponse.json(updated, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save CMS payload' },
      { status: 400 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isStorageWritable()) {
    return NextResponse.json({ error: READ_ONLY_SERVERLESS_MESSAGE }, { status: 501 });
  }

  try {
    const body = (await req.json()) as { action?: string };
    if (body.action === 'reset-defaults') {
      const restored = await resetCmsDbToDefaults();
      return NextResponse.json(restored, {
        headers: { 'Cache-Control': 'no-store' },
      });
    }
    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid request' },
      { status: 400 }
    );
  }
}
