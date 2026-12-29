import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthorized } from '@/lib/adminAuth';
import {
  isStorageWritable,
  listAllMediaItems,
  READ_ONLY_SERVERLESS_MESSAGE,
  UPLOADS_ROOT,
} from '@/lib/cmsStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdminAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const items = await listAllMediaItems();
  return NextResponse.json({ items }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isStorageWritable()) {
    return NextResponse.json({ error: READ_ONLY_SERVERLESS_MESSAGE }, { status: 501 });
  }

  try {
    const body = (await req.json()) as { id?: string };
    const id = String(body.id ?? '');
    if (!id.startsWith('up:')) {
      return NextResponse.json(
        { error: 'Only uploaded files can be deleted; built-in theme assets are preserved.' },
        { status: 400 }
      );
    }

    const rel = id.slice(3).replace(/^\/+/, '');
    const targetPath = path.resolve(UPLOADS_ROOT, rel);
    if (!targetPath.startsWith(UPLOADS_ROOT + path.sep)) {
      return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
    }

    await fs.unlink(targetPath);
    return NextResponse.json({ deleted: id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Delete failed' },
      { status: 400 }
    );
  }
}
