import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthorized } from '@/lib/adminAuth';
import {
  ALLOWED_MEDIA_FOLDERS,
  getMimeTypeForExt,
  isStorageWritable,
  isSupportedMediaUpload,
  READ_ONLY_SERVERLESS_MESSAGE,
  UPLOADS_ROOT,
} from '@/lib/cmsStore';
import { CmsMediaItem, MediaFolderKey } from '@/types/site';

export const dynamic = 'force-dynamic';

const MAX_FILE_BYTES = 250 * 1024 * 1024; // 250 MB per uploaded reel / video / image
const MAX_CHUNK_BYTES = 2 * 1024 * 1024; // 2 MB max single chunk
const CHUNKS_ROOT = path.join(UPLOADS_ROOT, '.chunks');
const STALE_CHUNK_MS = 2 * 60 * 60 * 1000;

function sanitizeSlug(name: string): string {
  const stem = name.replace(/\.[^.]+$/, '');
  const clean = stem
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return clean || 'media';
}

function resolveFolder(raw: string | null | undefined): MediaFolderKey {
  const clean = String(raw ?? 'reels').trim().toLowerCase();
  return ALLOWED_MEDIA_FOLDERS.includes(clean as MediaFolderKey)
    ? (clean as MediaFolderKey)
    : 'videos';
}

async function cleanupStaleChunkFiles(): Promise<void> {
  try {
    const entries = await fs.readdir(CHUNKS_ROOT, { withFileTypes: true });
    const now = Date.now();
    for (const e of entries) {
      if (!e.isFile()) continue;
      const p = path.join(CHUNKS_ROOT, e.name);
      const st = await fs.stat(p).catch(() => null);
      if (st && now - st.mtimeMs > STALE_CHUNK_MS) {
        await fs.unlink(p).catch(() => {});
      }
    }
  } catch {
    // Ignore cleanup errors when chunk dir does not yet exist
  }
}

async function handleChunkUpload(req: NextRequest): Promise<NextResponse> {
  const uploadId = req.headers.get('x-upload-id')?.trim() ?? '';
  if (!/^[a-zA-Z0-9_-]{8,64}$/.test(uploadId)) {
    return NextResponse.json({ error: 'Invalid upload session identifier.' }, { status: 400 });
  }

  const rawFileName = req.headers.get('x-file-name') ?? '';
  let originalName = 'upload.bin';
  try {
    originalName = path.basename(decodeURIComponent(rawFileName));
  } catch {
    originalName = path.basename(rawFileName);
  }
  const ext = path.extname(originalName).toLowerCase();
  const mediaKind = isSupportedMediaUpload(ext);
  if (!mediaKind) {
    return NextResponse.json(
      {
        error: `Unsupported file type "${ext}" for ${originalName}. Allowed: mp4, webm, mov, m4v, jpg, jpeg, png, webp, avif, svg, gif.`,
      },
      { status: 415 }
    );
  }

  const chunkIndex = Number(req.headers.get('x-chunk-index') ?? -1);
  const totalChunks = Number(req.headers.get('x-total-chunks') ?? 0);
  const declaredSize = Number(req.headers.get('x-file-size') ?? 0);
  const folder = resolveFolder(req.headers.get('x-folder'));

  if (
    !Number.isInteger(chunkIndex) ||
    !Number.isInteger(totalChunks) ||
    chunkIndex < 0 ||
    totalChunks < 1 ||
    chunkIndex >= totalChunks ||
    totalChunks > 512
  ) {
    return NextResponse.json({ error: 'Invalid chunk index or count.' }, { status: 400 });
  }

  if (declaredSize > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: `File "${originalName}" exceeds the 250 MB upload limit.` },
      { status: 413 }
    );
  }

  const chunkBuffer = Buffer.from(await req.arrayBuffer());
  if (chunkBuffer.length === 0 || chunkBuffer.length > MAX_CHUNK_BYTES) {
    return NextResponse.json(
      { error: 'Invalid chunk payload size (must be > 0 and <= 2 MB).' },
      { status: 400 }
    );
  }

  await fs.mkdir(CHUNKS_ROOT, { recursive: true });
  const partPath = path.resolve(CHUNKS_ROOT, `${uploadId}.part`);
  if (!partPath.startsWith(path.resolve(CHUNKS_ROOT))) {
    return NextResponse.json({ error: 'Forbidden path.' }, { status: 403 });
  }

  if (chunkIndex === 0) {
    await cleanupStaleChunkFiles();
    await fs.writeFile(partPath, chunkBuffer);
  } else {
    const existingStat = await fs.stat(partPath).catch(() => null);
    if (!existingStat) {
      return NextResponse.json(
        { error: 'Upload chunk session expired or missing chunk 0. Please retry.' },
        { status: 409 }
      );
    }
    if (existingStat.size + chunkBuffer.length > MAX_FILE_BYTES) {
      await fs.unlink(partPath).catch(() => {});
      return NextResponse.json(
        { error: `File "${originalName}" exceeds the 250 MB upload limit.` },
        { status: 413 }
      );
    }
    await fs.appendFile(partPath, chunkBuffer);
  }

  if (chunkIndex < totalChunks - 1) {
    return NextResponse.json(
      { partial: true, receivedChunk: chunkIndex, totalChunks },
      { status: 200 }
    );
  }

  const finalStat = await fs.stat(partPath);
  const folderDir = path.join(UPLOADS_ROOT, folder);
  await fs.mkdir(folderDir, { recursive: true });

  const uniqueName = `${sanitizeSlug(originalName)}-${crypto.randomBytes(4).toString('hex')}${ext}`;
  const targetPath = path.join(folderDir, uniqueName);
  await fs.rename(partPath, targetPath);

  const item: CmsMediaItem = {
    id: `up:${folder}/${uniqueName}`,
    fileName: uniqueName,
    originalName,
    folder,
    kind: mediaKind,
    mimeType: getMimeTypeForExt(ext),
    sizeBytes: finalStat.size,
    url: `/api/media/${folder}/${uniqueName}`,
    uploadedAt: new Date().toISOString(),
    source: 'uploaded',
  };

  return NextResponse.json({ uploaded: [item] }, { status: 201 });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isStorageWritable()) {
    return NextResponse.json({ error: READ_ONLY_SERVERLESS_MESSAGE }, { status: 501 });
  }

  try {
    if (req.headers.get('x-upload-mode') === 'chunk') {
      return await handleChunkUpload(req);
    }

    const formData = await req.formData();
    const folder = resolveFolder(String(formData.get('folder') ?? 'reels'));

    const files = formData
      .getAll('file')
      .filter((item): item is File => item instanceof File && item.size > 0);

    if (files.length === 0) {
      return NextResponse.json({ error: 'No non-empty files were provided.' }, { status: 400 });
    }

    const folderDir = path.join(UPLOADS_ROOT, folder);
    await fs.mkdir(folderDir, { recursive: true });

    const uploaded: CmsMediaItem[] = [];

    for (const file of files) {
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds the 250 MB upload limit.` },
          { status: 413 }
        );
      }

      const ext = path.extname(file.name).toLowerCase();
      const mediaKind = isSupportedMediaUpload(ext);
      if (!mediaKind) {
        return NextResponse.json(
          {
            error: `Unsupported file type "${ext}" for ${file.name}. Allowed: mp4, webm, mov, m4v, jpg, jpeg, png, webp, avif, svg, gif.`,
          },
          { status: 415 }
        );
      }

      const uniqueName = `${sanitizeSlug(file.name)}-${crypto.randomBytes(4).toString('hex')}${ext}`;
      const targetPath = path.join(folderDir, uniqueName);
      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(targetPath, buffer);

      uploaded.push({
        id: `up:${folder}/${uniqueName}`,
        fileName: uniqueName,
        originalName: file.name,
        folder,
        kind: mediaKind,
        mimeType: getMimeTypeForExt(ext),
        sizeBytes: file.size,
        url: `/api/media/${folder}/${uniqueName}`,
        uploadedAt: new Date().toISOString(),
        source: 'uploaded',
      });
    }

    return NextResponse.json({ uploaded }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    );
  }
}
