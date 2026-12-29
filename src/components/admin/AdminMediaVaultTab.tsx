'use client';

import React, { useRef, useState } from 'react';
import { uploadMediaFiles } from '@/lib/adminUploadClient';
import { CmsMediaItem, MediaFolderKey } from '@/types/site';
import styles from './admin.module.scss';

const FOLDERS: MediaFolderKey[] = [
  'reels',
  'videos',
  'photos',
  'posters',
  'crew',
  'services',
  'partners',
  'blog',
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface AdminMediaVaultTabProps {
  mediaItems: CmsMediaItem[];
  onUploadedMedia: (items: CmsMediaItem[]) => void;
  onDeleteMedia: (id: string) => void;
  onCreateProjectFromMedia: (item: CmsMediaItem) => void;
}

/**
 * Drag-and-drop Media Vault for reels, videos, photography stills, portraits, posters, and logos.
 */
export function AdminMediaVaultTab({
  mediaItems,
  onUploadedMedia,
  onDeleteMedia,
  onCreateProjectFromMedia,
}: AdminMediaVaultTabProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [targetFolder, setTargetFolder] = useState<MediaFolderKey>('reels');
  const [filterKind, setFilterKind] = useState<'all' | 'video' | 'image' | 'uploaded'>('all');
  const [search, setSearch] = useState('');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const uploadFiles = async (files: FileList | File[]) => {
    const arr = Array.from(files);
    if (arr.length === 0) return;
    setUploading(true);
    setUploadPct(0);
    setStatusMsg(null);
    try {
      const uploaded = await uploadMediaFiles({
        folder: targetFolder,
        files: arr,
        onProgress: (pct, name) => {
          setUploadPct(pct);
          setStatusMsg(`Uploading ${name} (${pct}%)...`);
        },
      });
      onUploadedMedia(uploaded);
      setStatusMsg(`Uploaded ${uploaded.length} file(s) to ${targetFolder}/`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      setUploadPct(0);
    }
  };

  const handleCopy = async (item: CmsMediaItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failure in headless test context
    }
  };

  const filtered = mediaItems.filter((m) => {
    if (filterKind === 'video' && m.kind !== 'video') return false;
    if (filterKind === 'image' && m.kind !== 'image') return false;
    if (filterKind === 'uploaded' && m.source !== 'uploaded') return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return m.fileName.toLowerCase().includes(q) || m.folder.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Media Vault (Reels, Videos &amp; Photos)</h2>
          <p className={styles.mutedText}>
            Upload MP4 or WebM reels and videos or JPG, PNG, and WebP photos directly to local streaming storage.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <label className={styles.label} htmlFor="vault-folder">
            Upload Folder:
          </label>
          <select
            id="vault-folder"
            className={styles.select}
            style={{ width: 'auto' }}
            value={targetFolder}
            onChange={(e) => setTargetFolder(e.target.value as MediaFolderKey)}
          >
            {FOLDERS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        className={`${styles.dropzone} ${dragging ? styles.dropzoneActive : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files?.length) {
            void uploadFiles(e.dataTransfer.files);
          }
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          data-testid="media-vault-file-input"
          accept="video/*,image/*,.mp4,.webm,.mov,.m4v,.jpg,.jpeg,.png,.webp,.avif,.svg,.gif"
          style={{ display: 'none' }}
          onChange={(e) => {
            if (e.target.files?.length) {
              void uploadFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />
        <strong>{uploading ? `Uploading files (${uploadPct}%)...` : 'Drag & Drop Reels, Videos, or Photos Here'}</strong>
        <p className={styles.mutedText}>
          Supports MP4, WebM, MOV, JPG, PNG, WebP, AVIF, SVG (up to 250 MB per file). Served immediately with byte-range streaming.
        </p>
        <button
          type="button"
          className={styles.btnPrimary}
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          Browse Files to Upload
        </button>
        {statusMsg ? <span style={{ fontWeight: 600 }}>{statusMsg}</span> : null}
      </div>

      <div className={styles.checkboxRow}>
        <input
          type="search"
          className={styles.input}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search files..."
          style={{ maxWidth: '260px' }}
        />
        {(['all', 'uploaded', 'video', 'image'] as const).map((k) => (
          <button
            key={k}
            type="button"
            className={filterKind === k ? styles.btnPrimary : styles.btnOutline}
            onClick={() => setFilterKind(k)}
          >
            {k === 'all'
              ? `All (${mediaItems.length})`
              : k === 'uploaded'
                ? 'Uploaded by Admin'
                : k === 'video'
                  ? 'Videos & Reels'
                  : 'Images & Photos'}
          </button>
        ))}
      </div>

      <div className={styles.mediaGrid} data-testid="media-vault-grid">
        {filtered.map((item) => (
          <div key={item.id} className={styles.mediaCard}>
            <div className={styles.mediaThumbWrap}>
              {item.kind === 'video' ? (
                <video
                  src={item.url}
                  controls
                  muted
                  playsInline
                  preload="none"
                  className={styles.mediaThumb}
                />
              ) : (
                <img src={item.url} alt={item.fileName} className={styles.mediaThumb} loading="lazy" />
              )}
            </div>
            <div className={styles.mediaCardMeta}>
              <strong style={{ fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.fileName}
              </strong>
              <span className={styles.mutedText}>
                {item.folder} · {formatBytes(item.sizeBytes)} · {item.source}
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                <button
                  type="button"
                  className={styles.btnOutline}
                  style={{ padding: '4px 10px', fontSize: '12px' }}
                  onClick={() => onCreateProjectFromMedia(item)}
                >
                  + Make Project
                </button>
                <button
                  type="button"
                  className={styles.btnOutline}
                  style={{ padding: '4px 10px', fontSize: '12px' }}
                  onClick={() => void handleCopy(item)}
                >
                  {copiedId === item.id ? 'Copied!' : 'Copy URL'}
                </button>
                {item.source === 'uploaded' ? (
                  <button
                    type="button"
                    className={styles.btnDanger}
                    style={{ padding: '4px 10px', fontSize: '12px' }}
                    onClick={() => onDeleteMedia(item.id)}
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
