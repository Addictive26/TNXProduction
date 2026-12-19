'use client';

import React, { useRef, useState } from 'react';
import { CmsMediaItem, MediaFolderKey } from '@/types/site';
import styles from './admin.module.scss';

interface MediaFieldInputProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder: MediaFolderKey;
  acceptKind: 'video' | 'image' | 'all';
  mediaItems: CmsMediaItem[];
  onUploaded: (items: CmsMediaItem[]) => void;
  placeholder?: string;
}

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url);
}

/**
 * Reusable media URL field with inline live preview, direct drag/file upload to server storage,
 * and a visual modal browser picking from uploaded reels, videos, photos, and built-in assets.
 */
export function MediaFieldInput({
  label,
  value,
  onChange,
  folder,
  acceptKind,
  mediaItems,
  onUploaded,
  placeholder,
}: MediaFieldInputProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');

  const acceptAttr =
    acceptKind === 'video'
      ? 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v'
      : acceptKind === 'image'
        ? 'image/*,.jpg,.jpeg,.png,.webp,.avif,.svg,.gif'
        : 'video/*,image/*,.mp4,.webm,.mov,.m4v,.jpg,.jpeg,.png,.webp,.avif,.svg';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append('folder', folder);
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { uploaded?: CmsMediaItem[]; error?: string };
      if (!res.ok || !data.uploaded?.length) {
        throw new Error(data.error || 'Upload failed');
      }
      onUploaded(data.uploaded);
      onChange(data.uploaded[0].url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const filteredItems = mediaItems.filter((item) => {
    if (acceptKind !== 'all' && item.kind !== acceptKind) return false;
    if (pickerSearch.trim()) {
      const q = pickerSearch.toLowerCase();
      return (
        item.fileName.toLowerCase().includes(q) ||
        item.folder.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className={styles.mediaFieldBox}>
      <span className={styles.label}>{label}</span>
      <div className={styles.mediaFieldTop}>
        {value ? (
          isVideoUrl(value) ? (
            <video src={value} muted playsInline className={styles.mediaPreviewThumb} />
          ) : (
            <img src={value} alt={label} className={styles.mediaPreviewThumb} />
          )
        ) : (
          <div
            className={styles.mediaPreviewThumb}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontSize: '11px' }}
          >
            Empty
          </div>
        )}
        <input
          type="text"
          className={styles.input}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? `/api/media/${folder}/...`}
          aria-label={label}
        />
      </div>

      <div className={styles.mediaFieldControls}>
        <input
          ref={fileRef}
          type="file"
          accept={acceptAttr}
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <button
          type="button"
          className={styles.btnPrimary}
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? 'Uploading...' : `Upload ${acceptKind === 'video' ? 'Video / Reel' : acceptKind === 'image' ? 'Image' : 'File'}`}
        </button>
        <button type="button" className={styles.btnOutline} onClick={() => setPickerOpen(true)}>
          Choose from Vault ({filteredItems.length})
        </button>
        {value ? (
          <button type="button" className={styles.btnOutline} onClick={() => onChange('')}>
            Clear
          </button>
        ) : null}
      </div>

      {uploadError ? <span style={{ color: 'var(--adm-danger)', fontSize: '12px' }}>{uploadError}</span> : null}

      {pickerOpen ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`Select media for ${label}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPickerOpen(false);
          }}
        >
          <div className={styles.modalDialog}>
            <div className={styles.cardHeader}>
              <div>
                <h3 className={styles.subTitle}>Select Media — {label}</h3>
                <p className={styles.mutedText}>
                  Pick an uploaded file or built-in asset ({filteredItems.length} available)
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="search"
                  className={styles.input}
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Filter by filename..."
                  style={{ width: '210px' }}
                />
                <button type="button" className={styles.btnOutline} onClick={() => setPickerOpen(false)}>
                  Close
                </button>
              </div>
            </div>

            <div className={styles.mediaGrid}>
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={styles.mediaCard}
                  style={{ textAlign: 'left', cursor: 'pointer' }}
                  onClick={() => {
                    onChange(item.url);
                    setPickerOpen(false);
                  }}
                >
                  <div className={styles.mediaThumbWrap}>
                    {item.kind === 'video' ? (
                      <video src={item.url} muted playsInline className={styles.mediaThumb} />
                    ) : (
                      <img src={item.url} alt={item.fileName} className={styles.mediaThumb} loading="lazy" />
                    )}
                  </div>
                  <div className={styles.mediaCardMeta}>
                    <strong style={{ fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.fileName}
                    </strong>
                    <span className={styles.mutedText}>
                      {item.source} · {item.folder}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
