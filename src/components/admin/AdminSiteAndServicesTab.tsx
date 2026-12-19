'use client';

import React from 'react';
import {
  BrandPresetKey,
  CmsMediaItem,
  PartnerItem,
  ServicePhase,
  SiteConfig,
} from '@/types/site';
import { MediaFieldInput } from './MediaFieldInput';
import styles from './admin.module.scss';

interface AdminBrandSettingsTabProps {
  activePreset: BrandPresetKey;
  onSelectPreset: (key: BrandPresetKey) => void;
  config: SiteConfig;
  onChangeConfig: (patch: Partial<SiteConfig>) => void;
  mediaItems: CmsMediaItem[];
  onUploadedMedia: (items: CmsMediaItem[]) => void;
}

/**
 * Controls brand identity, showreel video/poster, Work categories, Contact details, Socials, Clients, and Partner logos.
 */
export function AdminBrandSettingsTab({
  activePreset,
  onSelectPreset,
  config,
  onChangeConfig,
  mediaItems,
  onUploadedMedia,
}: AdminBrandSettingsTabProps) {
  const updateSocial = (idx: number, patch: { label?: string; href?: string }) => {
    const next = [...config.socials];
    next[idx] = { ...next[idx], ...patch };
    onChangeConfig({ socials: next });
  };

  const updatePartner = (idx: number, patch: Partial<PartnerItem>) => {
    const next = [...config.partners];
    next[idx] = { ...next[idx], ...patch };
    onChangeConfig({ partners: next });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Brand Identity, Copy &amp; Layout</h2>
            <p className={styles.mutedText}>
              Edit studio brand name, SEO title, preloader statement, menu style, and Work category filters.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {(['tnxproduction', 'handplayed'] as BrandPresetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                className={activePreset === key ? styles.btnPrimary : styles.btnOutline}
                onClick={() => onSelectPreset(key)}
              >
                {key === 'tnxproduction' ? 'TNX Production (Default)' : 'Handplayed Preset'}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.formGrid}>
          <div className={styles.formField}>
            <label className={styles.label} htmlFor="cfg-wordmark">
              Header Wordmark
            </label>
            <input
              id="cfg-wordmark"
              className={styles.input}
              value={config.brandWordmark}
              onChange={(e) => onChangeConfig({ brandWordmark: e.target.value })}
            />
          </div>

          <div className={styles.formField}>
            <label className={styles.label} htmlFor="cfg-sitetitle">
              Browser Title / SEO
            </label>
            <input
              id="cfg-sitetitle"
              className={styles.input}
              value={config.siteTitle}
              onChange={(e) => onChangeConfig({ siteTitle: e.target.value })}
            />
          </div>

          <div className={styles.formField}>
            <label className={styles.label} htmlFor="cfg-preloader">
              Preloader Curtain Headline / Wordmark
            </label>
            <input
              id="cfg-preloader"
              className={styles.input}
              value={config.preloaderHeadline}
              onChange={(e) => onChangeConfig({ preloaderHeadline: e.target.value })}
            />
          </div>

          <div className={styles.formField}>
            <label className={styles.label} htmlFor="cfg-preloader-style">
              Preloader Presentation
            </label>
            <select
              id="cfg-preloader-style"
              className={styles.select}
              value={config.preloaderStyle}
              onChange={(e) =>
                onChangeConfig({ preloaderStyle: e.target.value as 'statement' | 'wordmark' })
              }
            >
              <option value="wordmark">Centered Silver Wordmark (TNX PDF)</option>
              <option value="statement">Large Editorial Statement</option>
            </select>
          </div>

          <div className={styles.formField}>
            <label className={styles.label} htmlFor="cfg-menu-layout">
              Navigation Menu Layout
            </label>
            <select
              id="cfg-menu-layout"
              className={styles.select}
              value={config.menuLayout}
              onChange={(e) =>
                onChangeConfig({
                  menuLayout: e.target.value as 'horizontal-triptych' | 'editorial-split',
                })
              }
            >
              <option value="horizontal-triptych">Horizontal Triptych (Work | Services | About)</option>
              <option value="editorial-split">Asymmetric Editorial Split + Featured Case</option>
            </select>
          </div>

          <div className={styles.formField}>
            <label className={styles.label} htmlFor="cfg-services-mode">
              Services UI Mode
            </label>
            <select
              id="cfg-services-mode"
              className={styles.select}
              value={config.servicesTabMode}
              onChange={(e) =>
                onChangeConfig({
                  servicesTabMode: e.target.value as 'folder-tabs' | 'list-slider',
                })
              }
            >
              <option value="folder-tabs">Cascading Manila Folder Tabs (TNX PDF)</option>
              <option value="list-slider">Split Accordion List</option>
            </select>
          </div>

          <div className={styles.formField}>
            <label className={styles.label} htmlFor="cfg-work-heading">
              Work Page Heading
            </label>
            <input
              id="cfg-work-heading"
              className={styles.input}
              value={config.workHeading}
              onChange={(e) => onChangeConfig({ workHeading: e.target.value })}
            />
          </div>

          <div className={styles.formField}>
            <label className={styles.label} htmlFor="cfg-filter-pos">
              Work Filter Position
            </label>
            <select
              id="cfg-filter-pos"
              className={styles.select}
              value={config.workFilterPosition}
              onChange={(e) =>
                onChangeConfig({ workFilterPosition: e.target.value as 'top' | 'bottom' })
              }
            >
              <option value="top">Top under heading (TNX PDF)</option>
              <option value="bottom">Fixed floating dock at bottom</option>
            </select>
          </div>

          <div className={`${styles.formField} ${styles.formFieldFull}`}>
            <span className={styles.label}>Interactive UI Toggles</span>
            <div className={styles.checkboxRow}>
              <label className={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={config.useCustomTnxIcons}
                  onChange={(e) => onChangeConfig({ useCustomTnxIcons: e.target.checked })}
                />
                ND Filter Theme Dial SVG
              </label>
              <label className={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={config.workHeaderDial}
                  onChange={(e) => onChangeConfig({ workHeaderDial: e.target.checked })}
                />
                O-Dial Icon inside Work Heading
              </label>
              <label className={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={config.workMediaToggle}
                  onChange={(e) => onChangeConfig({ workMediaToggle: e.target.checked })}
                />
                Video / Photo Switcher Buttons on /work
              </label>
              <label className={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={config.footerShowBlog}
                  onChange={(e) => onChangeConfig({ footerShowBlog: e.target.checked })}
                />
                Show Blog &amp; Get an offer in Footer Pages
              </label>
            </div>
          </div>

          <div className={`${styles.formField} ${styles.formFieldFull}`}>
            <label className={styles.label} htmlFor="cfg-work-cats">
              Work Category Filter Pills (comma-separated)
            </label>
            <input
              id="cfg-work-cats"
              className={styles.input}
              value={config.workCategories.join(', ')}
              onChange={(e) =>
                onChangeConfig({
                  workCategories: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>

          <div className={`${styles.formField} ${styles.formFieldFull}`}>
            <label className={styles.label} htmlFor="cfg-desc">
              Site Meta Description
            </label>
            <textarea
              id="cfg-desc"
              className={styles.textarea}
              value={config.siteDescription}
              onChange={(e) => onChangeConfig({ siteDescription: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Main Studio Showreel (/about Hero &amp; Lightbox)</h2>
            <p className={styles.mutedText}>Upload a new studio showreel MP4 or WebM video and poster image.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <div className={styles.formFieldFull}>
            <MediaFieldInput
              label="Showreel Video (.mp4)"
              value={config.showreelVideoMp4}
              onChange={(url) => onChangeConfig({ showreelVideoMp4: url })}
              folder="reels"
              acceptKind="video"
              mediaItems={mediaItems}
              onUploaded={onUploadedMedia}
            />
          </div>
          <div className={styles.formFieldFull}>
            <MediaFieldInput
              label="Showreel WebM (.webm — optional)"
              value={config.showreelVideoWebm}
              onChange={(url) => onChangeConfig({ showreelVideoWebm: url })}
              folder="reels"
              acceptKind="video"
              mediaItems={mediaItems}
              onUploaded={onUploadedMedia}
            />
          </div>
          <div className={styles.formFieldFull}>
            <MediaFieldInput
              label="Showreel Poster Still"
              value={config.showreelPoster}
              onChange={(url) => onChangeConfig({ showreelPoster: url })}
              folder="posters"
              acceptKind="image"
              mediaItems={mediaItems}
              onUploaded={onUploadedMedia}
            />
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Contact, Footer, Clients &amp; Partner Logos</h2>
          </div>
        </div>
        <div className={styles.formGrid}>
          <div className={styles.formField}>
            <label className={styles.label} htmlFor="cfg-phone">
              Phone
            </label>
            <input
              id="cfg-phone"
              className={styles.input}
              value={config.phone}
              onChange={(e) => onChangeConfig({ phone: e.target.value })}
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.label} htmlFor="cfg-email">
              Email
            </label>
            <input
              id="cfg-email"
              className={styles.input}
              value={config.email}
              onChange={(e) => onChangeConfig({ email: e.target.value })}
            />
          </div>
          <div className={`${styles.formField} ${styles.formFieldFull}`}>
            <label className={styles.label} htmlFor="cfg-addresses">
              Addresses (one per line)
            </label>
            <textarea
              id="cfg-addresses"
              className={styles.textarea}
              value={config.addresses.join('\n')}
              onChange={(e) =>
                onChangeConfig({
                  addresses: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
          <div className={`${styles.formField} ${styles.formFieldFull}`}>
            <label className={styles.label} htmlFor="cfg-footer-head">
              Footer Call-to-Action Headline
            </label>
            <textarea
              id="cfg-footer-head"
              className={styles.textarea}
              value={config.footerHeadline}
              onChange={(e) => onChangeConfig({ footerHeadline: e.target.value })}
            />
          </div>
          <div className={`${styles.formField} ${styles.formFieldFull}`}>
            <label className={styles.label} htmlFor="cfg-clients">
              Selected Clients Grid (comma-separated)
            </label>
            <input
              id="cfg-clients"
              className={styles.input}
              value={config.selectedClients.join(', ')}
              onChange={(e) =>
                onChangeConfig({
                  selectedClients: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className={styles.label}>Social Links</span>
            <button
              type="button"
              className={styles.btnOutline}
              onClick={() =>
                onChangeConfig({
                  socials: [...config.socials, { label: 'Vimeo', href: 'https://vimeo.com/' }],
                })
              }
            >
              + Add Social Link
            </button>
          </div>
          {config.socials.map((soc, idx) => (
            <div key={idx} className={styles.arrayRow}>
              <input
                className={styles.input}
                value={soc.label}
                placeholder="Label"
                onChange={(e) => updateSocial(idx, { label: e.target.value })}
              />
              <input
                className={styles.input}
                value={soc.href}
                placeholder="https://..."
                onChange={(e) => updateSocial(idx, { href: e.target.value })}
              />
              <button
                type="button"
                className={styles.btnDanger}
                onClick={() =>
                  onChangeConfig({ socials: config.socials.filter((_, i) => i !== idx) })
                }
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className={styles.label}>Footer Partner Credits &amp; Badges</span>
            <button
              type="button"
              className={styles.btnOutline}
              onClick={() =>
                onChangeConfig({
                  partners: [...config.partners, { name: 'New Partner', logoUrl: '', shape: 'square' }],
                })
              }
            >
              + Add Partner
            </button>
          </div>
          {config.partners.map((partner, idx) => (
            <div
              key={idx}
              style={{
                border: '1px solid var(--adm-border)',
                borderRadius: '12px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div className={styles.arrayRow}>
                <input
                  aria-label={`Partner ${idx + 1} name`}
                  className={styles.input}
                  value={partner.name}
                  placeholder="Partner Name"
                  onChange={(e) => updatePartner(idx, { name: e.target.value })}
                />
                <select
                  aria-label={`Partner ${idx + 1} badge shape`}
                  className={styles.select}
                  value={partner.shape ?? 'square'}
                  onChange={(e) =>
                    updatePartner(idx, { shape: e.target.value as 'square' | 'circle' })
                  }
                >
                  <option value="square">Square Badge</option>
                  <option value="circle">Circle Badge</option>
                </select>
                <button
                  type="button"
                  className={styles.btnDanger}
                  onClick={() =>
                    onChangeConfig({ partners: config.partners.filter((_, i) => i !== idx) })
                  }
                >
                  Remove
                </button>
              </div>
              <MediaFieldInput
                label={`${partner.name} Logo Image`}
                value={partner.logoUrl ?? ''}
                onChange={(url) => updatePartner(idx, { logoUrl: url })}
                folder="partners"
                acceptKind="image"
                mediaItems={mediaItems}
                onUploaded={onUploadedMedia}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface AdminServicesTabProps {
  config: SiteConfig;
  onChangeConfig: (patch: Partial<SiteConfig>) => void;
  servicePhases: ServicePhase[];
  onChangeServicePhases: (next: ServicePhase[]) => void;
  mediaItems: CmsMediaItem[];
  onUploadedMedia: (items: CmsMediaItem[]) => void;
}

/**
 * Controls /our-services intro copy and the 4 cascading folder / split service phases.
 */
export function AdminServicesTab({
  config,
  onChangeConfig,
  servicePhases,
  onChangeServicePhases,
  mediaItems,
  onUploadedMedia,
}: AdminServicesTabProps) {
  const updatePhase = (idx: number, patch: Partial<ServicePhase>) => {
    const next = [...servicePhases];
    next[idx] = { ...next[idx], ...patch };
    onChangeServicePhases(next);
  };

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Services &amp; Folder Tabs (/our-services)</h2>
          <p className={styles.mutedText}>
            Edit section heading, description, service capabilities, and folder tab images/engravings.
          </p>
        </div>
      </div>

      <div className={styles.formGrid}>
        <div className={styles.formField}>
          <label className={styles.label} htmlFor="srv-heading">
            Services Heading
          </label>
          <input
            id="srv-heading"
            className={styles.input}
            value={config.servicesHeading}
            onChange={(e) => onChangeConfig({ servicesHeading: e.target.value })}
          />
        </div>
        <div className={`${styles.formField} ${styles.formFieldFull}`}>
          <label className={styles.label} htmlFor="srv-desc">
            Services Intro Paragraph
          </label>
          <textarea
            id="srv-desc"
            className={styles.textarea}
            value={config.servicesDescription}
            onChange={(e) => onChangeConfig({ servicesDescription: e.target.value })}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
        {servicePhases.map((phase, idx) => (
          <div
            key={phase.id}
            style={{
              border: '1px solid var(--adm-border)',
              borderRadius: '14px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.label} htmlFor={`phase-title-${phase.id}`}>
                  Phase Title
                </label>
                <input
                  id={`phase-title-${phase.id}`}
                  className={styles.input}
                  value={phase.title}
                  onChange={(e) => updatePhase(idx, { title: e.target.value })}
                />
              </div>
              <div className={styles.formField}>
                <label className={styles.label} htmlFor={`phase-desc-${phase.id}`}>
                  Short Description
                </label>
                <input
                  id={`phase-desc-${phase.id}`}
                  className={styles.input}
                  value={phase.description ?? ''}
                  onChange={(e) => updatePhase(idx, { description: e.target.value })}
                />
              </div>
              <div className={`${styles.formField} ${styles.formFieldFull}`}>
                <label className={styles.label} htmlFor={`phase-items-${phase.id}`}>
                  Services List (one item per line)
                </label>
                <textarea
                  id={`phase-items-${phase.id}`}
                  className={styles.textarea}
                  value={(phase.tnxItems ?? phase.items).join('\n')}
                  onChange={(e) => {
                    const lines = e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    updatePhase(idx, { items: lines, tnxItems: lines });
                  }}
                />
              </div>
              <div className={styles.formFieldFull}>
                <MediaFieldInput
                  label={`${phase.title} Folder Visual / Artwork`}
                  value={phase.tnxImageUrl ?? phase.imageUrl}
                  onChange={(url) => updatePhase(idx, { imageUrl: url, tnxImageUrl: url })}
                  folder="services"
                  acceptKind="image"
                  mediaItems={mediaItems}
                  onUploaded={onUploadedMedia}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
