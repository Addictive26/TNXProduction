import type { CmsMediaItem, MediaFolderKey } from '@/types/site';

const CHUNK_SIZE_BYTES = 700 * 1024; // 700 KB keeps every HTTP POST safely under proxy/CDN limits

/**
 * Safely parses JSON from an HTTP response without crashing on plain-text/HTML
 * error responses such as HTTP 413 "Request Entity Too Large".
 */
export async function parseSafeJsonResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) {
    if (!res.ok) {
      throw new Error(`Request failed with HTTP ${res.status} (${res.statusText || 'Unknown error'})`);
    }
    return {} as T;
  }

  let parsed: (T & { error?: string }) | null = null;
  try {
    parsed = JSON.parse(text) as T & { error?: string };
  } catch {
    parsed = null;
  }

  if (parsed !== null) {
    if (!res.ok) {
      throw new Error(parsed.error || `Request failed with HTTP ${res.status}`);
    }
    return parsed;
  }

  if (res.status === 413 || /request entity too large/i.test(text)) {
    throw new Error('Server rejected request size (HTTP 413). Please retry with chunked upload.');
  }
  const snippet = text.replace(/\s+/g, ' ').trim().slice(0, 140);
  throw new Error(`Server returned HTTP ${res.status}: ${snippet}`);
}

function generateUploadId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, '');
  }
  return `up-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function uploadSingleChunked(
  file: File,
  folder: MediaFolderKey,
  onFileProgress?: (fraction: number) => void
): Promise<CmsMediaItem> {
  const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE_BYTES));
  const uploadId = generateUploadId();
  let finalItem: CmsMediaItem | null = null;

  for (let idx = 0; idx < totalChunks; idx += 1) {
    const start = idx * CHUNK_SIZE_BYTES;
    const end = Math.min(file.size, start + CHUNK_SIZE_BYTES);
    const slice = file.slice(start, end);

    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'x-upload-mode': 'chunk',
        'x-upload-id': uploadId,
        'x-chunk-index': String(idx),
        'x-total-chunks': String(totalChunks),
        'x-folder': folder,
        'x-file-name': encodeURIComponent(file.name),
        'x-file-size': String(file.size),
      },
      body: slice,
    });

    const data = await parseSafeJsonResponse<{
      uploaded?: CmsMediaItem[];
      partial?: boolean;
    }>(res);

    onFileProgress?.((idx + 1) / totalChunks);

    if (data.uploaded?.[0]) {
      finalItem = data.uploaded[0];
    }
  }

  if (!finalItem) {
    throw new Error(`Upload did not complete for "${file.name}".`);
  }
  return finalItem;
}

/**
 * Uploads one or more media files cleanly, automatically streaming files over
 * 900 KB in 900 KB binary chunks to avoid reverse-proxy / Serverless HTTP 413 errors.
 */
export async function uploadMediaFiles({
  folder,
  files,
  onProgress,
}: {
  folder: MediaFolderKey;
  files: FileList | File[];
  onProgress?: (percent: number, currentFile: string) => void;
}): Promise<CmsMediaItem[]> {
  const arr = Array.from(files).filter((f) => f.size > 0);
  if (arr.length === 0) {
    throw new Error('Please choose a non-empty video or image file.');
  }

  const totalBytes = arr.reduce((sum, f) => sum + f.size, 0);
  let completedBytes = 0;
  const uploaded: CmsMediaItem[] = [];

  for (const file of arr) {
    if (file.size <= CHUNK_SIZE_BYTES) {
      onProgress?.(Math.round((completedBytes / totalBytes) * 100), file.name);
      const fd = new FormData();
      fd.append('folder', folder);
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await parseSafeJsonResponse<{ uploaded?: CmsMediaItem[] }>(res);
      if (!data.uploaded?.length) {
        throw new Error(`Upload failed for "${file.name}".`);
      }
      uploaded.push(...data.uploaded);
      completedBytes += file.size;
      onProgress?.(Math.round((completedBytes / totalBytes) * 100), file.name);
    } else {
      const item = await uploadSingleChunked(file, folder, (fraction) => {
        const currentBytes = completedBytes + Math.round(file.size * fraction);
        onProgress?.(Math.min(100, Math.round((currentBytes / totalBytes) * 100)), file.name);
      });
      uploaded.push(item);
      completedBytes += file.size;
    }
  }

  onProgress?.(100, arr[arr.length - 1].name);
  return uploaded;
}
