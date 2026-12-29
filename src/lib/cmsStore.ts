import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { AWARDS, CREW_MEMBERS, TESTIMONIALS, TNX_CREW_MEMBERS, TNX_TESTIMONIALS } from '@/data/about';
import { ARTICLES } from '@/data/blog';
import { buildDefaultProjectsCatalog } from '@/data/projects';
import { SERVICE_PHASES } from '@/data/services';
import { SITE_PRESETS } from '@/data/siteConfig';
import { CmsDatabase, CmsMediaItem, CmsPublicData, InquirySubmission, MediaFolderKey } from '@/types/site';
import { prefixCmsPublicData } from '@/lib/assetPath';

const BUNDLED_DATA_ROOT = path.resolve(process.cwd(), 'data');
const BUNDLED_CMS_STORE_PATH = path.join(BUNDLED_DATA_ROOT, 'cms-store.json');

export const DATA_ROOT = process.env.TNX_DATA_DIR?.trim()
  ? path.resolve(process.env.TNX_DATA_DIR.trim())
  : BUNDLED_DATA_ROOT;
export const CMS_STORE_PATH = path.join(DATA_ROOT, 'cms-store.json');
export const CMS_BACKUP_PATH = path.join(DATA_ROOT, 'cms-store.backup.json');
export const UPLOADS_ROOT = path.join(DATA_ROOT, 'uploads');
const PUBLIC_ROOT = path.resolve(process.cwd(), 'public');

export const READ_ONLY_SERVERLESS_MESSAGE =
  'This serverless deployment (Vercel) uses a read-only filesystem. Edit and upload media locally (npm run dev -> /admin) then push to GitHub, or host on a persistent server (Hostinger, Railway, Render, Fly.io, VPS) with writable TNX_DATA_DIR storage.';

export function isStorageWritable(): boolean {
  if (process.env.VERCEL === '1') {
    return false;
  }
  try {
    let testDir = DATA_ROOT;
    while (!fsSync.existsSync(testDir)) {
      const parent = path.dirname(testDir);
      if (parent === testDir) break;
      testDir = parent;
    }
    fsSync.accessSync(testDir, fsSync.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

export const ALLOWED_MEDIA_FOLDERS: MediaFolderKey[] = [
  'reels',
  'videos',
  'photos',
  'posters',
  'crew',
  'services',
  'partners',
  'blog',
];

const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov', '.m4v']);
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.svg', '.gif']);

const MIME_BY_EXT: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/x-m4v',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.vtt': 'text/vtt',
};

export function getMimeTypeForExt(ext: string): string {
  return MIME_BY_EXT[ext.toLowerCase()] ?? 'application/octet-stream';
}

export function buildSeedCmsDatabase(): CmsDatabase {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    sitePresets: structuredClone(SITE_PRESETS),
    projects: structuredClone(buildDefaultProjectsCatalog()),
    servicePhases: structuredClone(SERVICE_PHASES),
    crewMembers: {
      handplayed: structuredClone(CREW_MEMBERS),
      tnxproduction: structuredClone(TNX_CREW_MEMBERS),
    },
    testimonials: {
      handplayed: structuredClone(TESTIMONIALS),
      tnxproduction: structuredClone(TNX_TESTIMONIALS),
    },
    awards: structuredClone(AWARDS),
    articles: structuredClone(ARTICLES),
    inquiries: [],
  };
}

let cachedDb: { mtimeMs: number; data: CmsDatabase } | null = null;

async function ensureDirectories(): Promise<void> {
  await fs.mkdir(DATA_ROOT, { recursive: true });
  await fs.mkdir(UPLOADS_ROOT, { recursive: true });
}

function mergeWithSeedDefaults(raw: Partial<CmsDatabase> | null | undefined): CmsDatabase {
  const seed = buildSeedCmsDatabase();
  if (!raw || typeof raw !== 'object') return seed;

  return {
    version: typeof raw.version === 'number' ? raw.version : seed.version,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : seed.updatedAt,
    sitePresets: {
      handplayed: { ...seed.sitePresets.handplayed, ...(raw.sitePresets?.handplayed ?? {}) },
      tnxproduction: { ...seed.sitePresets.tnxproduction, ...(raw.sitePresets?.tnxproduction ?? {}) },
    },
    projects: Array.isArray(raw.projects) && raw.projects.length > 0 ? raw.projects : seed.projects,
    servicePhases:
      Array.isArray(raw.servicePhases) && raw.servicePhases.length > 0
        ? raw.servicePhases
        : seed.servicePhases,
    crewMembers: {
      handplayed:
        Array.isArray(raw.crewMembers?.handplayed) && raw.crewMembers.handplayed.length > 0
          ? raw.crewMembers.handplayed
          : seed.crewMembers.handplayed,
      tnxproduction:
        Array.isArray(raw.crewMembers?.tnxproduction) && raw.crewMembers.tnxproduction.length > 0
          ? raw.crewMembers.tnxproduction
          : seed.crewMembers.tnxproduction,
    },
    testimonials: {
      handplayed:
        Array.isArray(raw.testimonials?.handplayed) && raw.testimonials.handplayed.length > 0
          ? raw.testimonials.handplayed
          : seed.testimonials.handplayed,
      tnxproduction:
        Array.isArray(raw.testimonials?.tnxproduction) && raw.testimonials.tnxproduction.length > 0
          ? raw.testimonials.tnxproduction
          : seed.testimonials.tnxproduction,
    },
    awards: Array.isArray(raw.awards) ? raw.awards : seed.awards,
    articles: Array.isArray(raw.articles) && raw.articles.length > 0 ? raw.articles : seed.articles,
    inquiries: Array.isArray(raw.inquiries) ? raw.inquiries : [],
  };
}

export async function readCmsDb(): Promise<CmsDatabase> {
  if (!fsSync.existsSync(CMS_STORE_PATH)) {
    // When TNX_DATA_DIR points to a fresh persistent folder outside hbuilds/,
    // seed from the bundled repository data/cms-store.json first so saved edits carry over.
    let initialData: CmsDatabase = buildSeedCmsDatabase();
    if (DATA_ROOT !== BUNDLED_DATA_ROOT && fsSync.existsSync(BUNDLED_CMS_STORE_PATH)) {
      try {
        const bundledRaw = await fs.readFile(BUNDLED_CMS_STORE_PATH, 'utf-8');
        initialData = mergeWithSeedDefaults(JSON.parse(bundledRaw) as Partial<CmsDatabase>);
      } catch {
        initialData = buildSeedCmsDatabase();
      }
    }
    if (isStorageWritable()) {
      try {
        await ensureDirectories();
        await fs.writeFile(CMS_STORE_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
        const stat = await fs.stat(CMS_STORE_PATH);
        cachedDb = { mtimeMs: stat.mtimeMs, data: initialData };
      } catch {
        // Fall back to in-memory seed cleanly on read-only hosts
      }
    }
    return structuredClone(initialData);
  }

  try {
    const stat = await fs.stat(CMS_STORE_PATH);
    if (cachedDb && cachedDb.mtimeMs === stat.mtimeMs) {
      return structuredClone(cachedDb.data);
    }
    const rawText = await fs.readFile(CMS_STORE_PATH, 'utf-8');
    const parsed = JSON.parse(rawText) as Partial<CmsDatabase>;
    const merged = mergeWithSeedDefaults(parsed);
    cachedDb = { mtimeMs: stat.mtimeMs, data: merged };
    return structuredClone(merged);
  } catch {
    const seed = buildSeedCmsDatabase();
    return structuredClone(seed);
  }
}

export async function readCmsDbPublic(): Promise<CmsPublicData> {
  const full = await readCmsDb();
  const { inquiries: _omit, ...pub } = full;
  void _omit;
  return prefixCmsPublicData(pub);
}

export async function writeCmsDb(partial: Partial<CmsDatabase>): Promise<CmsDatabase> {
  await ensureDirectories();
  const current = await readCmsDb();

  if (fsSync.existsSync(CMS_STORE_PATH)) {
    await fs.copyFile(CMS_STORE_PATH, CMS_BACKUP_PATH).catch(() => {});
  }

  const next = mergeWithSeedDefaults({
    ...current,
    ...partial,
    sitePresets: partial.sitePresets
      ? {
          handplayed: { ...current.sitePresets.handplayed, ...(partial.sitePresets.handplayed ?? {}) },
          tnxproduction: {
            ...current.sitePresets.tnxproduction,
            ...(partial.sitePresets.tnxproduction ?? {}),
          },
        }
      : current.sitePresets,
    crewMembers: partial.crewMembers
      ? { ...current.crewMembers, ...partial.crewMembers }
      : current.crewMembers,
    testimonials: partial.testimonials
      ? { ...current.testimonials, ...partial.testimonials }
      : current.testimonials,
    updatedAt: new Date().toISOString(),
  });

  const tmpPath = `${CMS_STORE_PATH}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(next, null, 2), 'utf-8');
  await fs.rename(tmpPath, CMS_STORE_PATH);
  const stat = await fs.stat(CMS_STORE_PATH);
  cachedDb = { mtimeMs: stat.mtimeMs, data: next };
  return structuredClone(next);
}

export async function resetCmsDbToDefaults(): Promise<CmsDatabase> {
  await ensureDirectories();
  if (fsSync.existsSync(CMS_STORE_PATH)) {
    await fs.copyFile(CMS_STORE_PATH, CMS_BACKUP_PATH).catch(() => {});
  }
  const current = await readCmsDb();
  const seed = buildSeedCmsDatabase();
  // Preserve recorded client inquiries when resetting site defaults
  const next: CmsDatabase = {
    ...seed,
    inquiries: current.inquiries,
    updatedAt: new Date().toISOString(),
  };
  await fs.writeFile(CMS_STORE_PATH, JSON.stringify(next, null, 2), 'utf-8');
  const stat = await fs.stat(CMS_STORE_PATH);
  cachedDb = { mtimeMs: stat.mtimeMs, data: next };
  return structuredClone(next);
}

export async function addInquirySubmission(
  entry: Omit<InquirySubmission, 'id' | 'createdAt' | 'status'>
): Promise<InquirySubmission> {
  const db = await readCmsDb();
  const record: InquirySubmission = {
    ...entry,
    id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    status: 'new',
  };
  await writeCmsDb({
    inquiries: [record, ...db.inquiries],
  });
  return record;
}

function classifyFolderFromPublicPath(relPath: string): MediaFolderKey {
  if (relPath.startsWith('videos/')) return 'videos';
  if (relPath.startsWith('posters/')) return 'posters';
  if (relPath.startsWith('images/crew/')) return 'crew';
  if (relPath.startsWith('images/services/')) return 'services';
  if (relPath.startsWith('images/partners/')) return 'partners';
  if (relPath.startsWith('images/blog/')) return 'blog';
  return 'photos';
}

async function walkFilesRecursive(
  baseDir: string,
  relPrefix = ''
): Promise<{ fullPath: string; relPath: string; sizeBytes: number; mtime: Date }[]> {
  const results: { fullPath: string; relPath: string; sizeBytes: number; mtime: Date }[] = [];
  try {
    if (!fsSync.existsSync(baseDir)) return results;
    const entries = await fs.readdir(baseDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(baseDir, entry.name);
      const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        const sub = await walkFilesRecursive(fullPath, relPath);
        results.push(...sub);
      } else if (entry.isFile()) {
        const st = await fs.stat(fullPath);
        results.push({ fullPath, relPath, sizeBytes: st.size, mtime: st.mtime });
      }
    }
  } catch {
    // Gracefully skip unreadable directories on serverless hosts
  }
  return results;
}

export async function listAllMediaItems(): Promise<CmsMediaItem[]> {
  const items: CmsMediaItem[] = [];

  const uploaded = await walkFilesRecursive(UPLOADS_ROOT);
  for (const f of uploaded) {
    const ext = path.extname(f.relPath).toLowerCase();
    const isVid = VIDEO_EXTS.has(ext);
    const isImg = IMAGE_EXTS.has(ext);
    if (!isVid && !isImg) continue;
    const parts = f.relPath.split('/');
    const folder = ALLOWED_MEDIA_FOLDERS.includes(parts[0] as MediaFolderKey)
      ? (parts[0] as MediaFolderKey)
      : 'videos';
    items.push({
      id: `up:${f.relPath}`,
      fileName: path.basename(f.relPath),
      originalName: path.basename(f.relPath),
      folder,
      kind: isVid ? 'video' : 'image',
      mimeType: getMimeTypeForExt(ext),
      sizeBytes: f.sizeBytes,
      url: `/api/media/${f.relPath}`,
      uploadedAt: f.mtime.toISOString(),
      source: 'uploaded',
    });
  }

  // Also index built-in public visual & video library for easy picking inside Admin
  for (const sub of ['videos', 'posters', 'images']) {
    const dir = path.join(PUBLIC_ROOT, sub);
    const files = await walkFilesRecursive(dir, sub);
    for (const f of files) {
      const ext = path.extname(f.relPath).toLowerCase();
      const isVid = VIDEO_EXTS.has(ext);
      const isImg = IMAGE_EXTS.has(ext);
      if (!isVid && !isImg) continue;
      items.push({
        id: `pub:${f.relPath}`,
        fileName: path.basename(f.relPath),
        originalName: path.basename(f.relPath),
        folder: classifyFolderFromPublicPath(f.relPath),
        kind: isVid ? 'video' : 'image',
        mimeType: getMimeTypeForExt(ext),
        sizeBytes: f.sizeBytes,
        url: `/${f.relPath}`,
        uploadedAt: f.mtime.toISOString(),
        source: 'builtin',
      });
    }
  }

  // Sort uploaded first (newest first), then built-in assets
  return items.sort((a, b) => {
    if (a.source !== b.source) return a.source === 'uploaded' ? -1 : 1;
    return b.uploadedAt.localeCompare(a.uploadedAt);
  });
}

export function isSupportedMediaUpload(ext: string): 'video' | 'image' | null {
  const lower = ext.toLowerCase();
  if (VIDEO_EXTS.has(lower)) return 'video';
  if (IMAGE_EXTS.has(lower)) return 'image';
  return null;
}
