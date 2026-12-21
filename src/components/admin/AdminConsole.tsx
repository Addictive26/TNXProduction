'use client';

import React, { useRef, useState } from 'react';
import { useSite } from '@/components/providers/SiteProvider';
import { parseSafeJsonResponse, uploadMediaFiles } from '@/lib/adminUploadClient';
import {
  BrandPresetKey,
  CmsDatabase,
  CmsMediaItem,
  InquirySubmission,
  MediaFolderKey,
  ProjectItem,
} from '@/types/site';
import { AdminMediaVaultTab } from './AdminMediaVaultTab';
import {
  AdminArticlesTab,
  AdminInquiriesAndAccessTab,
  AdminPeopleTab,
} from './AdminPeopleAndStoriesTab';
import { AdminProjectsTab } from './AdminProjectsTab';
import { AdminBrandSettingsTab, AdminServicesTab } from './AdminSiteAndServicesTab';
import styles from './admin.module.scss';

type AdminSection =
  | 'overview'
  | 'projects'
  | 'media'
  | 'brand'
  | 'services'
  | 'people'
  | 'blog'
  | 'inquiries';

interface AdminConsoleProps {
  initialDb: CmsDatabase;
  initialMedia: CmsMediaItem[];
  initialAuth: {
    lockEnabled: boolean;
    authorized: boolean;
    envManaged: boolean;
    storageWritable?: boolean;
  };
}

/**
 * Full-control Studio CMS Dashboard at /admin:
 * upload reels, videos & photos, edit hero/work/services/about/blog/footer data,
 * inspect client inquiries, and persist changes atomically with live cross-tab sync.
 */
export function AdminConsole({ initialDb, initialMedia, initialAuth }: AdminConsoleProps) {
  const { darkMode, toggleDarkMode, refreshCms } = useSite();

  const [auth, setAuth] = useState(initialAuth);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [db, setDb] = useState<CmsDatabase>(initialDb);
  const [mediaItems, setMediaItems] = useState<CmsMediaItem[]>(initialMedia);
  const [activePreset, setActivePreset] = useState<BrandPresetKey>('tnxproduction');
  const [section, setSection] = useState<AdminSection>('overview');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    initialDb.projects[0]?.id ?? null
  );

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const quickUploadRef = useRef<HTMLInputElement | null>(null);
  const [quickFolder, setQuickFolder] = useState<MediaFolderKey>('reels');
  const [quickUploading, setQuickUploading] = useState(false);
  const [quickUploadPct, setQuickUploadPct] = useState(0);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const broadcastSync = () => {
    if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('tnx-cms-sync');
      ch.postMessage({ type: 'updated', at: Date.now() });
      ch.close();
    }
  };

  const reloadAdminState = async () => {
    const [cmsRes, mediaRes] = await Promise.all([
      fetch('/api/cms?scope=admin', { cache: 'no-store' }),
      fetch('/api/admin/media', { cache: 'no-store' }),
    ]);
    if (cmsRes.ok) {
      try {
        const nextDb = await parseSafeJsonResponse<CmsDatabase>(cmsRes);
        setDb(nextDb);
      } catch {
        // Ignore transient parse failures
      }
    }
    if (mediaRes.ok) {
      try {
        const mData = await parseSafeJsonResponse<{ items?: CmsMediaItem[] }>(mediaRes);
        if (mData.items) setMediaItems(mData.items);
      } catch {
        // Ignore transient parse failures
      }
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', passcode: passcodeInput }),
    });
    if (!res.ok) {
      setAuthError('Invalid studio passcode.');
      return;
    }
    setPasscodeInput('');
    setAuth((prev) => ({ ...prev, authorized: true }));
    await reloadAdminState();
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/cms', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(db),
      });
      const data = await parseSafeJsonResponse<CmsDatabase>(res);
      setDb(data);
      setDirty(false);
      await refreshCms();
      broadcastSync();
      showToast('All CMS changes saved & published live!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadedMedia = (items: CmsMediaItem[]) => {
    setMediaItems((prev) => [...items, ...prev]);
    showToast(`Uploaded ${items.length} file(s) to Media Vault`);
  };

  const handleDeleteMedia = async (id: string) => {
    const res = await fetch('/api/admin/media', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setMediaItems((prev) => prev.filter((item) => item.id !== id));
      showToast('Uploaded file deleted');
    } else {
      showToast('Could not delete file');
    }
  };

  const handleCreateProjectFromMedia = (item: CmsMediaItem) => {
    const id = `proj-${Date.now()}`;
    const stem = item.fileName.replace(/\.[^.]+$/, '').replace(/-[a-f0-9]{8}$/i, '');
    const title = stem
      .split(/[-_]+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ') || 'New Reel';

    const created: ProjectItem = {
      id,
      slug: `${stem.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
      title,
      subtitle: item.kind === 'video' ? 'Reel Release' : 'Photography Series',
      category: item.kind === 'video' ? 'Commercial' : 'Photography',
      paginationLabel: item.kind === 'video' ? 'Commercial' : 'Photography',
      mediaKind: item.kind === 'video' ? 'video' : 'photo',
      presets: ['tnxproduction'],
      inWorkCatalog: true,
      featuredOnTnxHome: false,
      tnxHomeOrder: 1,
      client: 'TNX Studio',
      director: 'Tanmoy',
      producer: 'Prem',
      servicesProvided: [item.kind === 'video' ? 'Directing' : 'Photography', 'Post-production'],
      about: 'Newly uploaded media showcase created in TNX Studio Admin.',
      vimeoId: '',
      localVideoMp4: item.kind === 'video' && !item.url.endsWith('.webm') ? item.url : '',
      localVideoWebm: item.kind === 'video' && item.url.endsWith('.webm') ? item.url : '',
      posterUrl: item.kind === 'image' ? item.url : '/posters/showreel-2022.webp',
      crewList: [{ role: 'PRODUCTION', value: 'tnxproduction.' }],
      fullCastExtra: [],
      relatedSlugs: [],
    };
    setDb((prev) => ({ ...prev, projects: [created, ...prev.projects] }));
    setSelectedProjectId(id);
    setDirty(true);
    setSection('projects');
    showToast(`Created draft project "${title}" — click Save All Changes to publish!`);
  };

  const handleQuickUpload = async (files: FileList) => {
    setQuickUploading(true);
    setQuickUploadPct(0);
    try {
      const uploaded = await uploadMediaFiles({
        folder: quickFolder,
        files,
        onProgress: (pct) => setQuickUploadPct(pct),
      });
      handleUploadedMedia(uploaded);
      if (uploaded.length === 1) {
        handleCreateProjectFromMedia(uploaded[0]);
      } else {
        setSection('media');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Quick upload failed');
    } finally {
      setQuickUploading(false);
      setQuickUploadPct(0);
    }
  };

  const updateDbAndMarkDirty = (updater: (prev: CmsDatabase) => CmsDatabase) => {
    setDb((prev) => updater(prev));
    setDirty(true);
  };

  if (auth.lockEnabled && !auth.authorized) {
    return (
      <div className={styles.adminShell}>
        <div className={styles.lockScreen}>
          <form className={styles.lockCard} onSubmit={handleLogin}>
            <span className={styles.brandTitle}>tnxproduction. / Studio Admin</span>
            <h1 className={styles.sectionTitle}>Enter Studio Passcode</h1>
            <p className={styles.mutedText}>
              Protected studio workspace for managing reels, videos, photography, and copy.
            </p>
            <input
              type="password"
              className={styles.input}
              placeholder="Studio passcode..."
              value={passcodeInput}
              onChange={(e) => setPasscodeInput(e.target.value)}
              autoFocus
            />
            {authError ? <span style={{ color: 'var(--adm-danger)' }}>{authError}</span> : null}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <a href="/home" className={styles.btnOutline}>
                ← Live Site
              </a>
              <button type="submit" className={styles.btnPrimary}>
                Unlock Admin
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const activeConfig = db.sitePresets[activePreset];
  const uploadedCount = mediaItems.filter((m) => m.source === 'uploaded').length;
  const heroCount = db.projects.filter((p) => p.featuredOnTnxHome).length;
  const newInquiriesCount = db.inquiries.filter((i) => i.status === 'new').length;

  const navItems: { key: AdminSection; label: string; count?: number }[] = [
    { key: 'overview', label: 'Overview & Quick Upload' },
    { key: 'projects', label: 'Reels & Projects', count: db.projects.length },
    { key: 'media', label: 'Media Vault', count: mediaItems.length },
    { key: 'brand', label: 'Brand, Home & Footer' },
    { key: 'services', label: 'Services Folders', count: db.servicePhases.length },
    { key: 'people', label: 'About Crew & Reviews', count: db.crewMembers[activePreset].length },
    { key: 'blog', label: 'Blog & Case Studies', count: db.articles.length },
    { key: 'inquiries', label: 'Inquiries & Security', count: db.inquiries.length },
  ];

  return (
    <div className={styles.adminShell} data-testid="admin-console">
      <header className={styles.topbar}>
        <div className={styles.brandCluster}>
          <span className={styles.brandTitle}>tnxproduction. Admin</span>
          <span className={styles.badgePill}>
            Preset: {activePreset === 'tnxproduction' ? 'TNX Production' : 'Handplayed'}
          </span>
          {dirty ? (
            <span className={`${styles.badgePill} ${styles.badgeDirty}`} data-testid="admin-dirty-badge">
              Unsaved changes
            </span>
          ) : (
            <span className={styles.badgePill}>Synced</span>
          )}
        </div>

        <div className={styles.topbarActions}>
          <button
            type="button"
            className={styles.btnOutline}
            onClick={toggleDarkMode}
            aria-label="Toggle admin color theme"
          >
            {darkMode ? 'Light UI' : 'Dark UI'}
          </button>
          <a href="/home" className={styles.btnOutline} target="_blank" rel="noopener noreferrer">
            Live /home ↗
          </a>
          <a href="/work" className={styles.btnOutline} target="_blank" rel="noopener noreferrer">
            Live /work ↗
          </a>
          {auth.lockEnabled ? (
            <button
              type="button"
              className={styles.btnOutline}
              onClick={async () => {
                await fetch('/api/admin/auth', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'logout' }),
                });
                setAuth((p) => ({ ...p, authorized: false }));
              }}
            >
              Lock
            </button>
          ) : null}
          <button
            type="button"
            className={styles.btnPrimary}
            data-testid="admin-save-all"
            disabled={saving}
            onClick={() => void handleSaveAll()}
          >
            {saving ? 'Saving...' : 'Save All Changes'}
          </button>
        </div>
      </header>

      <div className={styles.workspace}>
        <aside className={styles.sidebar} aria-label="Admin sections">
          {navItems.map((nav) => (
            <button
              key={nav.key}
              type="button"
              data-testid={`admin-nav-${nav.key}`}
              className={`${styles.navBtn} ${section === nav.key ? styles.navBtnActive : ''}`}
              onClick={() => setSection(nav.key)}
            >
              <span>{nav.label}</span>
              {typeof nav.count === 'number' ? (
                <span style={{ fontSize: '12px', fontWeight: 600 }}>{nav.count}</span>
              ) : null}
            </button>
          ))}
        </aside>

        <main className={styles.mainPanel}>
          {auth.storageWritable === false ? (
            <div
              role="status"
              style={{
                padding: '12px 16px',
                borderRadius: '12px',
                border: '1px solid #d97706',
                backgroundColor: 'rgba(217, 119, 6, 0.12)',
                fontSize: '13px',
                lineHeight: 1.5,
              }}
            >
              <strong>Read-Only Serverless Hosting Detected (Vercel):</strong> Direct video/photo
              uploads and CMS file saves require a persistent writable disk. Edit and upload reels
              locally (<code>npm run dev</code> → <code>/admin</code>) and push to GitHub, or host
              on Railway / Render / VPS with writable storage (or attach cloud Blob + database).
            </div>
          ) : null}
          {section === 'overview' ? (
            <>
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <div>
                    <h1 className={styles.sectionTitle}>Studio Control Center</h1>
                    <p className={styles.mutedText}>
                      Manage reels, videos, photography series, portfolio order, services folders, team bios, and brand settings in real time.
                    </p>
                  </div>
                </div>

                <div className={styles.statsGrid}>
                  <div className={styles.statBox}>
                    <span className={styles.mutedText}>Total Reels &amp; Projects</span>
                    <strong className={styles.statValue}>{db.projects.length}</strong>
                  </div>
                  <div className={styles.statBox}>
                    <span className={styles.mutedText}>Hero Carousel Slides</span>
                    <strong className={styles.statValue}>{heroCount}</strong>
                  </div>
                  <div className={styles.statBox}>
                    <span className={styles.mutedText}>Admin Uploads / Total Media</span>
                    <strong className={styles.statValue}>
                      {uploadedCount} / {mediaItems.length}
                    </strong>
                  </div>
                  <div className={styles.statBox}>
                    <span className={styles.mutedText}>Crew / Client Briefs</span>
                    <strong className={styles.statValue}>
                      {db.crewMembers[activePreset].length} / {newInquiriesCount}
                    </strong>
                  </div>
                </div>
              </div>

              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <div>
                    <h2 className={styles.sectionTitle}>Quick Upload Reel, Video or Photo</h2>
                    <p className={styles.mutedText}>
                      Upload an MP4 or WebM reel or JPG, PNG, or WebP photo directly and turn it into a new project in one step.
                    </p>
                  </div>
                  <select
                    aria-label="Quick upload target folder"
                    className={styles.select}
                    style={{ width: 'auto' }}
                    value={quickFolder}
                    onChange={(e) => setQuickFolder(e.target.value as MediaFolderKey)}
                  >
                    <option value="reels">Reels (.mp4/.webm)</option>
                    <option value="videos">Videos (.mp4/.webm)</option>
                    <option value="photos">Photography (.jpg/.webp/.png)</option>
                    <option value="posters">Posters</option>
                    <option value="crew">Crew Portraits</option>
                  </select>
                </div>

                <div className={styles.dropzone}>
                  <input
                    ref={quickUploadRef}
                    type="file"
                    multiple
                    accept="video/*,image/*,.mp4,.webm,.mov,.m4v,.jpg,.jpeg,.png,.webp,.avif,.svg"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        void handleQuickUpload(e.target.files);
                        e.target.value = '';
                      }
                    }}
                  />
                  <strong>
                    {quickUploading
                      ? `Uploading & creating showcase (${quickUploadPct}%)...`
                      : 'Upload New Reel, Video or Photo to Live Server'}
                  </strong>
                  <p className={styles.mutedText}>
                    Single-file upload jumps straight to the project composer so you can add title, category, credits &amp; publish immediately.
                  </p>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className={styles.btnPrimary}
                      disabled={quickUploading}
                      onClick={() => quickUploadRef.current?.click()}
                    >
                      Select Files to Upload
                    </button>
                    <button
                      type="button"
                      className={styles.btnOutline}
                      onClick={() => setSection('projects')}
                    >
                      Manage Hero &amp; Work Projects
                    </button>
                    <button
                      type="button"
                      className={styles.btnOutline}
                      onClick={() => setSection('brand')}
                    >
                      Edit Brand, Contact &amp; Showreel
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : null}

          {section === 'projects' ? (
            <AdminProjectsTab
              projects={db.projects}
              onChangeProjects={(nextProjects) =>
                updateDbAndMarkDirty((prev) => ({ ...prev, projects: nextProjects }))
              }
              mediaItems={mediaItems}
              onUploadedMedia={handleUploadedMedia}
              selectedId={selectedProjectId}
              onSelectId={setSelectedProjectId}
            />
          ) : null}

          {section === 'media' ? (
            <AdminMediaVaultTab
              mediaItems={mediaItems}
              onUploadedMedia={handleUploadedMedia}
              onDeleteMedia={(id) => void handleDeleteMedia(id)}
              onCreateProjectFromMedia={handleCreateProjectFromMedia}
            />
          ) : null}

          {section === 'brand' ? (
            <AdminBrandSettingsTab
              activePreset={activePreset}
              onSelectPreset={setActivePreset}
              config={activeConfig}
              onChangeConfig={(patch) =>
                updateDbAndMarkDirty((prev) => ({
                  ...prev,
                  sitePresets: {
                    ...prev.sitePresets,
                    [activePreset]: { ...prev.sitePresets[activePreset], ...patch },
                  },
                }))
              }
              mediaItems={mediaItems}
              onUploadedMedia={handleUploadedMedia}
            />
          ) : null}

          {section === 'services' ? (
            <AdminServicesTab
              config={activeConfig}
              onChangeConfig={(patch) =>
                updateDbAndMarkDirty((prev) => ({
                  ...prev,
                  sitePresets: {
                    ...prev.sitePresets,
                    [activePreset]: { ...prev.sitePresets[activePreset], ...patch },
                  },
                }))
              }
              servicePhases={db.servicePhases}
              onChangeServicePhases={(nextPhases) =>
                updateDbAndMarkDirty((prev) => ({ ...prev, servicePhases: nextPhases }))
              }
              mediaItems={mediaItems}
              onUploadedMedia={handleUploadedMedia}
            />
          ) : null}

          {section === 'people' ? (
            <AdminPeopleTab
              config={activeConfig}
              onChangeConfig={(patch) =>
                updateDbAndMarkDirty((prev) => ({
                  ...prev,
                  sitePresets: {
                    ...prev.sitePresets,
                    [activePreset]: { ...prev.sitePresets[activePreset], ...patch },
                  },
                }))
              }
              crewMembers={db.crewMembers[activePreset]}
              onChangeCrew={(nextCrew) =>
                updateDbAndMarkDirty((prev) => ({
                  ...prev,
                  crewMembers: { ...prev.crewMembers, [activePreset]: nextCrew },
                }))
              }
              testimonials={db.testimonials[activePreset]}
              onChangeTestimonials={(nextTestimonials) =>
                updateDbAndMarkDirty((prev) => ({
                  ...prev,
                  testimonials: { ...prev.testimonials, [activePreset]: nextTestimonials },
                }))
              }
              awards={db.awards}
              onChangeAwards={(nextAwards) =>
                updateDbAndMarkDirty((prev) => ({ ...prev, awards: nextAwards }))
              }
              mediaItems={mediaItems}
              onUploadedMedia={handleUploadedMedia}
            />
          ) : null}

          {section === 'blog' ? (
            <AdminArticlesTab
              articles={db.articles}
              onChangeArticles={(nextArticles) =>
                updateDbAndMarkDirty((prev) => ({ ...prev, articles: nextArticles }))
              }
              mediaItems={mediaItems}
              onUploadedMedia={handleUploadedMedia}
            />
          ) : null}

          {section === 'inquiries' ? (
            <AdminInquiriesAndAccessTab
              inquiries={db.inquiries}
              onUpdateInquiryStatus={async (id, status) => {
                try {
                  const res = await fetch('/api/inquiries', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id, status }),
                  });
                  const data = await parseSafeJsonResponse<{ inquiries: InquirySubmission[] }>(res);
                  setDb((prev) => ({ ...prev, inquiries: data.inquiries }));
                  showToast('Inquiry status updated');
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Could not update inquiry');
                }
              }}
              onDeleteInquiry={async (id) => {
                try {
                  const res = await fetch('/api/inquiries', {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id }),
                  });
                  const data = await parseSafeJsonResponse<{ inquiries: InquirySubmission[] }>(res);
                  setDb((prev) => ({ ...prev, inquiries: data.inquiries }));
                  showToast('Inquiry deleted');
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Could not delete inquiry');
                }
              }}
              lockEnabled={auth.lockEnabled}
              envManaged={auth.envManaged}
              onConfigurePasscode={async (passcode) => {
                try {
                  const res = await fetch('/api/admin/auth', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'configure', passcode }),
                  });
                  const data = await parseSafeJsonResponse<{ lockEnabled?: boolean }>(res);
                  setAuth((prev) => ({
                    ...prev,
                    lockEnabled: Boolean(data.lockEnabled),
                    authorized: true,
                  }));
                  showToast(
                    data.lockEnabled
                      ? 'Studio passcode enabled'
                      : 'Studio passcode lock removed'
                  );
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Could not update passcode');
                }
              }}
              onResetDefaults={async () => {
                try {
                  const res = await fetch('/api/cms', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'reset-defaults' }),
                  });
                  const nextDb = await parseSafeJsonResponse<CmsDatabase>(res);
                  setDb(nextDb);
                  setDirty(false);
                  await refreshCms();
                  broadcastSync();
                  showToast('Restored default site content cleanly');
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Reset failed');
                }
              }}
            />
          ) : null}
        </main>
      </div>

      {toast ? (
        <div className={styles.toastBar} role="status" aria-live="polite" data-testid="admin-toast">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
