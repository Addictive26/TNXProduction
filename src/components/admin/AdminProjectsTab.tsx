'use client';

import React, { useMemo, useState } from 'react';
import {
  BrandPresetKey,
  CmsMediaItem,
  ProjectCategory,
  ProjectItem,
} from '@/types/site';
import { MediaFieldInput } from './MediaFieldInput';
import styles from './admin.module.scss';

const CATEGORIES: ProjectCategory[] = [
  'Commercial',
  'Documentary',
  'Music',
  'Architectural',
  'Doctor',
  'F&B',
  'Photography',
  'Film',
  'Social',
];

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `project-${Date.now()}`
  );
}

interface AdminProjectsTabProps {
  projects: ProjectItem[];
  onChangeProjects: (next: ProjectItem[]) => void;
  mediaItems: CmsMediaItem[];
  onUploadedMedia: (items: CmsMediaItem[]) => void;
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
}

/**
 * Full project, reel, video & photography manager:
 * create, reorder, toggle Home Hero carousel & Work Video/Photo visibility, and edit full metadata.
 */
export function AdminProjectsTab({
  projects,
  onChangeProjects,
  mediaItems,
  onUploadedMedia,
  selectedId,
  onSelectId,
}: AdminProjectsTabProps) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'hero' | 'video' | 'photo'>('all');

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (filterMode === 'hero' && !p.featuredOnTnxHome && !p.featuredOnHome) return false;
      if (filterMode === 'video' && p.mediaKind === 'photo') return false;
      if (filterMode === 'photo' && p.mediaKind !== 'photo' && p.mediaKind !== 'both') return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          (p.subtitle ?? '').toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [projects, filterMode, search]);

  const activeProject =
    projects.find((p) => p.id === selectedId) ?? filtered[0] ?? projects[0] ?? null;

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    onChangeProjects(projects.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleCreate = () => {
    const id = `proj-${Date.now()}`;
    const nextItem: ProjectItem = {
      id,
      slug: `new-production-${projects.length + 1}`,
      title: 'New Production',
      subtitle: 'Director Cut',
      category: 'Commercial',
      paginationLabel: 'Commercial',
      mediaKind: 'video',
      presets: ['tnxproduction'],
      inWorkCatalog: true,
      featuredOnTnxHome: false,
      tnxHomeOrder: 1,
      client: 'Client Name',
      agency: 'TNX Studio',
      director: 'Tanmoy',
      dop: 'Tanmoy',
      producer: 'Prem',
      servicesProvided: ['Creative Direction', 'Directing', 'Editing & Color Correction'],
      about: 'Describe the creative approach, production setup, and story.',
      vimeoId: '',
      localVideoMp4: '/videos/showreel-2022.mp4',
      localVideoWebm: '/videos/showreel-2022.webm',
      posterUrl: '/posters/showreel-2022.webp',
      crewList: [
        { role: 'PRODUCTION HOUSE', value: 'tnxproduction.' },
        { role: 'DIRECTOR', value: 'Tanmoy' },
        { role: 'PRODUCER', value: 'Prem' },
      ],
      fullCastExtra: [],
      relatedSlugs: [],
    };
    onChangeProjects([nextItem, ...projects]);
    onSelectId(id);
  };

  const handleDuplicate = (source: ProjectItem) => {
    const id = `proj-${Date.now()}`;
    const clone: ProjectItem = {
      ...structuredClone(source),
      id,
      slug: `${source.slug}-copy-${Math.floor(Math.random() * 900 + 100)}`,
      title: `${source.title} (Copy)`,
      featuredOnTnxHome: false,
      featuredOnHome: false,
    };
    onChangeProjects([clone, ...projects]);
    onSelectId(id);
  };

  const handleDelete = (id: string) => {
    const next = projects.filter((p) => p.id !== id);
    onChangeProjects(next);
    if (selectedId === id) {
      onSelectId(next[0]?.id ?? null);
    }
  };

  const moveIndex = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChangeProjects(copy);
  };

  const togglePreset = (project: ProjectItem, key: BrandPresetKey) => {
    const current = project.presets ?? ['tnxproduction'];
    const exists = current.includes(key);
    const next = exists ? current.filter((k) => k !== key) : [...current, key];
    updateProject(project.id, { presets: next.length > 0 ? next : [key] });
  };

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Reels, Videos, Photos &amp; Projects</h2>
          <p className={styles.mutedText}>
            Control every project on /home Hero Carousel, /work Video &amp; Photo grids, and /projects/[slug] pages.
          </p>
        </div>
        <button
          type="button"
          className={styles.btnPrimary}
          data-testid="admin-add-project"
          onClick={handleCreate}
        >
          + Add Reel / Project
        </button>
      </div>

      <div className={styles.checkboxRow}>
        <input
          type="search"
          className={styles.input}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects by title, category, slug..."
          style={{ maxWidth: '300px' }}
        />
        {(['all', 'hero', 'video', 'photo'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            className={filterMode === mode ? styles.btnPrimary : styles.btnOutline}
            onClick={() => setFilterMode(mode)}
          >
            {mode === 'all'
              ? `All (${projects.length})`
              : mode === 'hero'
                ? 'Hero Featured'
                : mode === 'video'
                  ? 'Videos / Reels'
                  : 'Photography'}
          </button>
        ))}
      </div>

      <div className={styles.splitEditor}>
        <div className={styles.listColumn}>
          {filtered.map((item) => {
            const globalIndex = projects.findIndex((p) => p.id === item.id);
            const isSelected = activeProject?.id === item.id;
            return (
              <div
                key={item.id}
                className={`${styles.projectRowCard} ${isSelected ? styles.projectRowActive : ''}`}
                onClick={() => onSelectId(item.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  {item.posterUrl ? (
                    <img src={item.posterUrl} alt="" className={styles.rowThumb} />
                  ) : item.localVideoMp4 ? (
                    <video src={item.localVideoMp4} muted className={styles.rowThumb} />
                  ) : (
                    <div className={styles.rowThumb} />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.title}
                    </div>
                    <div className={styles.mutedText} style={{ fontSize: '11.5px' }}>
                      {item.category} · {item.mediaKind ?? 'video'}
                      {item.featuredOnTnxHome ? ` · Hero #${item.tnxHomeOrder ?? '?'}` : ''}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className={styles.btnOutline}
                    aria-label={`Move ${item.title} up`}
                    disabled={globalIndex <= 0}
                    style={{ padding: '4px 8px' }}
                    onClick={() => moveIndex(globalIndex, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className={styles.btnOutline}
                    aria-label={`Move ${item.title} down`}
                    disabled={globalIndex >= projects.length - 1}
                    style={{ padding: '4px 8px' }}
                    onClick={() => moveIndex(globalIndex, 1)}
                  >
                    ↓
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {activeProject ? (
          <div className={styles.card} data-testid="admin-project-editor">
            <div className={styles.cardHeader}>
              <div>
                <h3 className={styles.subTitle}>Editing: {activeProject.title}</h3>
                <a
                  href={`/projects/${activeProject.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.mutedText}
                  style={{ textDecoration: 'underline' }}
                >
                  Open /projects/{activeProject.slug} ↗
                </a>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className={styles.btnOutline}
                  onClick={() => handleDuplicate(activeProject)}
                >
                  Duplicate
                </button>
                <button
                  type="button"
                  className={styles.btnDanger}
                  onClick={() => handleDelete(activeProject.id)}
                >
                  Delete
                </button>
              </div>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.label} htmlFor="proj-title">
                  Title
                </label>
                <input
                  id="proj-title"
                  className={styles.input}
                  value={activeProject.title}
                  onChange={(e) => updateProject(activeProject.id, { title: e.target.value })}
                />
              </div>

              <div className={styles.formField}>
                <label className={styles.label} htmlFor="proj-subtitle">
                  Subtitle
                </label>
                <input
                  id="proj-subtitle"
                  className={styles.input}
                  value={activeProject.subtitle ?? ''}
                  onChange={(e) => updateProject(activeProject.id, { subtitle: e.target.value })}
                />
              </div>

              <div className={styles.formField}>
                <label className={styles.label} htmlFor="proj-slug">
                  URL Slug
                </label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    id="proj-slug"
                    className={styles.input}
                    value={activeProject.slug}
                    onChange={(e) =>
                      updateProject(activeProject.id, {
                        slug: e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-]+/g, '-')
                          .replace(/^-+/, ''),
                      })
                    }
                  />
                  <button
                    type="button"
                    className={styles.btnOutline}
                    onClick={() =>
                      updateProject(activeProject.id, { slug: slugify(activeProject.title) })
                    }
                  >
                    Auto
                  </button>
                </div>
              </div>

              <div className={styles.formField}>
                <label className={styles.label} htmlFor="proj-category">
                  Category
                </label>
                <select
                  id="proj-category"
                  className={styles.select}
                  value={activeProject.category}
                  onChange={(e) =>
                    updateProject(activeProject.id, {
                      category: e.target.value as ProjectCategory,
                    })
                  }
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formField}>
                <label className={styles.label} htmlFor="proj-mediakind">
                  Work Format Filter (Video / Photo)
                </label>
                <select
                  id="proj-mediakind"
                  className={styles.select}
                  value={activeProject.mediaKind ?? 'video'}
                  onChange={(e) =>
                    updateProject(activeProject.id, {
                      mediaKind: e.target.value as 'video' | 'photo' | 'both',
                    })
                  }
                >
                  <option value="video">Video / Reel only</option>
                  <option value="photo">Photo / Stills only</option>
                  <option value="both">Both (Appears in Video &amp; Photo tabs)</option>
                </select>
              </div>

              <div className={styles.formField}>
                <label className={styles.label} htmlFor="proj-pagelabel">
                  Hero Pagination Label (Optional)
                </label>
                <input
                  id="proj-pagelabel"
                  className={styles.input}
                  value={activeProject.paginationLabel ?? ''}
                  placeholder="e.g. Commercial."
                  onChange={(e) =>
                    updateProject(activeProject.id, { paginationLabel: e.target.value })
                  }
                />
              </div>

              <div className={`${styles.formField} ${styles.formFieldFull}`}>
                <span className={styles.label}>Placement &amp; Visibility</span>
                <div className={styles.checkboxRow}>
                  <label className={styles.checkLabel}>
                    <input
                      type="checkbox"
                      checked={activeProject.inWorkCatalog !== false}
                      onChange={(e) =>
                        updateProject(activeProject.id, { inWorkCatalog: e.target.checked })
                      }
                    />
                    Show on /work page
                  </label>
                  <label className={styles.checkLabel}>
                    <input
                      type="checkbox"
                      checked={Boolean(activeProject.featuredOnTnxHome)}
                      onChange={(e) =>
                        updateProject(activeProject.id, {
                          featuredOnTnxHome: e.target.checked,
                          ...(e.target.checked && !activeProject.tnxHomeOrder
                            ? { tnxHomeOrder: 1 }
                            : {}),
                        })
                      }
                    />
                    Feature on /home Hero Reel Carousel
                  </label>
                  {activeProject.featuredOnTnxHome ? (
                    <label className={styles.checkLabel}>
                      Hero Slot #
                      <input
                        type="number"
                        min={1}
                        max={20}
                        className={styles.input}
                        style={{ width: '70px' }}
                        value={activeProject.tnxHomeOrder ?? 1}
                        onChange={(e) =>
                          updateProject(activeProject.id, {
                            tnxHomeOrder: Number(e.target.value) || 1,
                          })
                        }
                      />
                    </label>
                  ) : null}
                  <label className={styles.checkLabel}>
                    <input
                      type="checkbox"
                      checked={(activeProject.presets ?? ['tnxproduction']).includes('tnxproduction')}
                      onChange={() => togglePreset(activeProject, 'tnxproduction')}
                    />
                    TNX Production preset
                  </label>
                  <label className={styles.checkLabel}>
                    <input
                      type="checkbox"
                      checked={(activeProject.presets ?? []).includes('handplayed')}
                      onChange={() => togglePreset(activeProject, 'handplayed')}
                    />
                    Handplayed preset
                  </label>
                </div>
              </div>

              <div className={styles.formFieldFull}>
                <MediaFieldInput
                  label="Main Video / Reel (.mp4 / .mov / YouTube / Vimeo)"
                  value={activeProject.localVideoMp4}
                  onChange={(url) => updateProject(activeProject.id, { localVideoMp4: url })}
                  folder="reels"
                  acceptKind="video"
                  mediaItems={mediaItems}
                  onUploaded={onUploadedMedia}
                  placeholder="Paste YouTube/Vimeo/MP4 URL or upload reel..."
                />
              </div>

              <div className={styles.formFieldFull}>
                <MediaFieldInput
                  label="WebM Optimized Loop (.webm — optional fast loop)"
                  value={activeProject.localVideoWebm}
                  onChange={(url) => updateProject(activeProject.id, { localVideoWebm: url })}
                  folder="videos"
                  acceptKind="video"
                  mediaItems={mediaItems}
                  onUploaded={onUploadedMedia}
                />
              </div>

              <div className={styles.formFieldFull}>
                <MediaFieldInput
                  label="Poster / Photography Image"
                  value={activeProject.posterUrl}
                  onChange={(url) => updateProject(activeProject.id, { posterUrl: url })}
                  folder={activeProject.mediaKind === 'photo' ? 'photos' : 'posters'}
                  acceptKind="image"
                  mediaItems={mediaItems}
                  onUploaded={onUploadedMedia}
                />
              </div>

              <div className={styles.formField}>
                <label className={styles.label} htmlFor="proj-client">
                  Client
                </label>
                <input
                  id="proj-client"
                  className={styles.input}
                  value={activeProject.client}
                  onChange={(e) => updateProject(activeProject.id, { client: e.target.value })}
                />
              </div>

              <div className={styles.formField}>
                <label className={styles.label} htmlFor="proj-agency">
                  Agency (optional)
                </label>
                <input
                  id="proj-agency"
                  className={styles.input}
                  value={activeProject.agency ?? ''}
                  onChange={(e) => updateProject(activeProject.id, { agency: e.target.value })}
                />
              </div>

              <div className={styles.formField}>
                <label className={styles.label} htmlFor="proj-director">
                  Director
                </label>
                <input
                  id="proj-director"
                  className={styles.input}
                  value={activeProject.director}
                  onChange={(e) => updateProject(activeProject.id, { director: e.target.value })}
                />
              </div>

              <div className={styles.formField}>
                <label className={styles.label} htmlFor="proj-producer">
                  Producer
                </label>
                <input
                  id="proj-producer"
                  className={styles.input}
                  value={activeProject.producer ?? ''}
                  onChange={(e) => updateProject(activeProject.id, { producer: e.target.value })}
                />
              </div>

              <div className={`${styles.formField} ${styles.formFieldFull}`}>
                <label className={styles.label} htmlFor="proj-about">
                  Project Synopsis / About
                </label>
                <textarea
                  id="proj-about"
                  className={styles.textarea}
                  value={activeProject.about}
                  onChange={(e) => updateProject(activeProject.id, { about: e.target.value })}
                />
              </div>

              <div className={`${styles.formField} ${styles.formFieldFull}`}>
                <label className={styles.label} htmlFor="proj-services">
                  Services Provided (one per line)
                </label>
                <textarea
                  id="proj-services"
                  className={styles.textarea}
                  value={activeProject.servicesProvided.join('\n')}
                  onChange={(e) =>
                    updateProject(activeProject.id, {
                      servicesProvided: e.target.value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>

              <div className={`${styles.formField} ${styles.formFieldFull}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={styles.label}>Primary Credits</span>
                  <button
                    type="button"
                    className={styles.btnOutline}
                    onClick={() =>
                      updateProject(activeProject.id, {
                        crewList: [...activeProject.crewList, { role: 'ROLE', value: 'Name' }],
                      })
                    }
                  >
                    + Add Credit
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {activeProject.crewList.map((row, idx) => (
                    <div key={idx} className={styles.arrayRow}>
                      <input
                        className={styles.input}
                        value={row.role}
                        placeholder="ROLE"
                        onChange={(e) => {
                          const next = [...activeProject.crewList];
                          next[idx] = { ...row, role: e.target.value };
                          updateProject(activeProject.id, { crewList: next });
                        }}
                      />
                      <input
                        className={styles.input}
                        value={row.value}
                        placeholder="Name"
                        onChange={(e) => {
                          const next = [...activeProject.crewList];
                          next[idx] = { ...row, value: e.target.value };
                          updateProject(activeProject.id, { crewList: next });
                        }}
                      />
                      <button
                        type="button"
                        className={styles.btnDanger}
                        onClick={() => {
                          const next = activeProject.crewList.filter((_, i) => i !== idx);
                          updateProject(activeProject.id, { crewList: next });
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className={styles.mutedText}>Select a project to edit or click + Add Reel / Project.</p>
        )}
      </div>
    </div>
  );
}
