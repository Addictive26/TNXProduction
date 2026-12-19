import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthorized } from '@/lib/adminAuth';
import {
  ALLOWED_MEDIA_FOLDERS,
  getMimeTypeForExt,
  isSupportedMediaUpload,
  UPLOADS_ROOT,
} from '@/lib/cmsStore';
import { CmsMediaItem, MediaFolderKey } from '@/types/site';

export const dynamic = 'force-dynamic';

const MAX_FILE_BYTES = 250 * 1024 * 1024; // 250 MB per uploaded reel / video / image

function sanitizeSlug(name: string): string {
  const stem = name.replace(/\.[^.]+$/, '');
  const clean = stem
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return clean || 'media';
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const rawFolder = String(formData.get('folder') ?? 'reels').trim().toLowerCase();
    const folder: MediaFolderKey = ALLOWED_MEDIA_FOLDERS.includes(rawFolder as MediaFolderKey)
      ? (rawFolder as MediaFolderKey)
      : 'videos';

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
