'use client';

import React, { useState } from 'react';
import {
  ArticleItem,
  AwardItem,
  CmsMediaItem,
  CrewMember,
  InquirySubmission,
  SiteConfig,
  TestimonialItem,
} from '@/types/site';
import { MediaFieldInput } from './MediaFieldInput';
import styles from './admin.module.scss';

interface AdminPeopleTabProps {
  config: SiteConfig;
  onChangeConfig: (patch: Partial<SiteConfig>) => void;
  crewMembers: CrewMember[];
  onChangeCrew: (next: CrewMember[]) => void;
  testimonials: TestimonialItem[];
  onChangeTestimonials: (next: TestimonialItem[]) => void;
  awards: AwardItem[];
  onChangeAwards: (next: AwardItem[]) => void;
  mediaItems: CmsMediaItem[];
  onUploadedMedia: (items: CmsMediaItem[]) => void;
}

/**
 * Manages /about Crew Members, Portraits, Testimonials, and Awards.
 */
export function AdminPeopleTab({
  config,
  onChangeConfig,
  crewMembers,
  onChangeCrew,
  testimonials,
  onChangeTestimonials,
  awards,
  onChangeAwards,
  mediaItems,
  onUploadedMedia,
}: AdminPeopleTabProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2 className={styles.sectionTitle}>About Page Headings &amp; In Short</h2>
        </div>
        <div className={styles.formGrid}>
          <div className={styles.formField}>
            <label className={styles.label} htmlFor="about-hero-heading">
              Showreel Hero Heading
            </label>
            <input
              id="about-hero-heading"
              className={styles.input}
              value={config.aboutHeroHeading}
              onChange={(e) => onChangeConfig({ aboutHeroHeading: e.target.value })}
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.label} htmlFor="about-crew-heading">
              Crew Section Heading
            </label>
            <input
              id="about-crew-heading"
              className={styles.input}
              value={config.aboutCrewHeading}
              onChange={(e) => onChangeConfig({ aboutCrewHeading: e.target.value })}
            />
          </div>
          <div className={`${styles.formField} ${styles.formFieldFull}`}>
            <label className={styles.label} htmlFor="about-short-statement">
              In Short Paragraphs (one paragraph per line)
            </label>
            <textarea
              id="about-short-statement"
              className={styles.textarea}
              value={config.aboutShortStatement.join('\n')}
              onChange={(e) =>
                onChangeConfig({
                  aboutShortStatement: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Crew Roster ({crewMembers.length})</h2>
            <p className={styles.mutedText}>Upload portraits, edit names, roles, bios, and contact emails.</p>
          </div>
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={() =>
              onChangeCrew([
                ...crewMembers,
                {
                  id: `crew-${Date.now()}`,
                  name: 'New Team Member',
                  role: 'Producer',
                  email: 'team@tnxproduction.com',
                  bio: 'Creative producer and collaborator.',
                  portraitUrl: '/images/crew/angel.webp',
                },
              ])
            }
          >
            + Add Crew Member
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {crewMembers.map((member, idx) => (
            <div
              key={member.id}
              style={{
                border: '1px solid var(--adm-border)',
                borderRadius: '14px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{member.name}</strong>
                <button
                  type="button"
                  className={styles.btnDanger}
                  onClick={() => onChangeCrew(crewMembers.filter((_, i) => i !== idx))}
                >
                  Remove
                </button>
              </div>
              <div className={styles.formGrid}>
                <div className={styles.formField}>
                  <label className={styles.label} htmlFor={`crew-name-${member.id}`}>
                    Name
                  </label>
                  <input
                    id={`crew-name-${member.id}`}
                    className={styles.input}
                    value={member.name}
                    onChange={(e) => {
                      const next = [...crewMembers];
                      next[idx] = { ...member, name: e.target.value };
                      onChangeCrew(next);
                    }}
                  />
                </div>
                <div className={styles.formField}>
                  <label className={styles.label} htmlFor={`crew-role-${member.id}`}>
                    Role
                  </label>
                  <input
                    id={`crew-role-${member.id}`}
                    className={styles.input}
                    value={member.role}
                    onChange={(e) => {
                      const next = [...crewMembers];
                      next[idx] = { ...member, role: e.target.value };
                      onChangeCrew(next);
                    }}
                  />
                </div>
                <div className={styles.formField}>
                  <label className={styles.label} htmlFor={`crew-email-${member.id}`}>
                    Email
                  </label>
                  <input
                    id={`crew-email-${member.id}`}
                    className={styles.input}
                    value={member.email ?? ''}
                    onChange={(e) => {
                      const next = [...crewMembers];
                      next[idx] = { ...member, email: e.target.value };
                      onChangeCrew(next);
                    }}
                  />
                </div>
                <div className={styles.formField}>
                  <label className={styles.label} htmlFor={`crew-bio-${member.id}`}>
                    Bio
                  </label>
                  <input
                    id={`crew-bio-${member.id}`}
                    className={styles.input}
                    value={member.bio}
                    onChange={(e) => {
                      const next = [...crewMembers];
                      next[idx] = { ...member, bio: e.target.value };
                      onChangeCrew(next);
                    }}
                  />
                </div>
                <div className={styles.formFieldFull}>
                  <MediaFieldInput
                    label="Portrait Photo"
                    value={member.portraitUrl}
                    onChange={(url) => {
                      const next = [...crewMembers];
                      next[idx] = { ...member, portraitUrl: url };
                      onChangeCrew(next);
                    }}
                    folder="crew"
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

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2 className={styles.sectionTitle}>Client Testimonials ({testimonials.length})</h2>
          <button
            type="button"
            className={styles.btnOutline}
            onClick={() =>
              onChangeTestimonials([
                ...testimonials,
                { id: `t-${Date.now()}`, author: 'Client Name', quote: 'Great production collaboration.' },
              ])
            }
          >
            + Add Testimonial
          </button>
        </div>
        {testimonials.map((t, idx) => (
          <div key={t.id} className={styles.arrayRow}>
            <input
              aria-label={`Testimonial ${idx + 1} author`}
              className={styles.input}
              value={t.author}
              placeholder="Author / Company"
              onChange={(e) => {
                const next = [...testimonials];
                next[idx] = { ...t, author: e.target.value };
                onChangeTestimonials(next);
              }}
            />
            <input
              aria-label={`Testimonial ${idx + 1} quote`}
              className={styles.input}
              value={t.quote}
              placeholder="Quote"
              onChange={(e) => {
                const next = [...testimonials];
                next[idx] = { ...t, quote: e.target.value };
                onChangeTestimonials(next);
              }}
            />
            <button
              type="button"
              className={styles.btnDanger}
              onClick={() => onChangeTestimonials(testimonials.filter((_, i) => i !== idx))}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2 className={styles.sectionTitle}>Awards &amp; Recognition ({awards.length})</h2>
          <button
            type="button"
            className={styles.btnOutline}
            onClick={() =>
              onChangeAwards([
                ...awards,
                {
                  id: `aw-${Date.now()}`,
                  title: 'New Award',
                  year: '2026',
                  badgeText: 'AWARD',
                  description: 'Award details.',
                  logoShape: 'effie',
                },
              ])
            }
          >
            + Add Award
          </button>
        </div>
        {awards.map((aw, idx) => (
          <div
            key={aw.id}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 90px 1fr 1.6fr auto',
              gap: '8px',
              alignItems: 'center',
            }}
          >
            <input
              aria-label={`Award ${idx + 1} title`}
              className={styles.input}
              value={aw.title}
              onChange={(e) => {
                const next = [...awards];
                next[idx] = { ...aw, title: e.target.value };
                onChangeAwards(next);
              }}
            />
            <input
              aria-label={`Award ${idx + 1} year`}
              className={styles.input}
              value={aw.year}
              onChange={(e) => {
                const next = [...awards];
                next[idx] = { ...aw, year: e.target.value };
                onChangeAwards(next);
              }}
            />
            <input
              aria-label={`Award ${idx + 1} badge text`}
              className={styles.input}
              value={aw.badgeText}
              onChange={(e) => {
                const next = [...awards];
                next[idx] = { ...aw, badgeText: e.target.value };
                onChangeAwards(next);
              }}
            />
            <input
              aria-label={`Award ${idx + 1} description`}
              className={styles.input}
              value={aw.description}
              onChange={(e) => {
                const next = [...awards];
                next[idx] = { ...aw, description: e.target.value };
                onChangeAwards(next);
              }}
            />
            <button
              type="button"
              className={styles.btnDanger}
              onClick={() => onChangeAwards(awards.filter((_, i) => i !== idx))}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface AdminArticlesTabProps {
  articles: ArticleItem[];
  onChangeArticles: (next: ArticleItem[]) => void;
  mediaItems: CmsMediaItem[];
  onUploadedMedia: (items: CmsMediaItem[]) => void;
}

/**
 * Manages /blog-page & /blog/[slug] stories and case studies.
 */
export function AdminArticlesTab({
  articles,
  onChangeArticles,
  mediaItems,
  onUploadedMedia,
}: AdminArticlesTabProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(articles[0]?.slug ?? '');
  const active = articles.find((a) => a.slug === selectedSlug) ?? articles[0] ?? null;

  const updateArticle = (slug: string, patch: Partial<ArticleItem>) => {
    onChangeArticles(articles.map((a) => (a.slug === slug ? { ...a, ...patch } : a)));
  };

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Blog &amp; Case Studies ({articles.length})</h2>
          <p className={styles.mutedText}>Create, edit, upload covers, and publish articles directly to /blog-page.</p>
        </div>
        <button
          type="button"
          className={styles.btnPrimary}
          onClick={() => {
            const newSlug = `story-${Date.now()}`;
            const created: ArticleItem = {
              slug: newSlug,
              title: 'New Studio Story',
              category: 'Blog',
              date: new Date().toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              }),
              readTime: '3 min read',
              imageUrl: '/images/blog/sofia-production.webp',
              excerpt: 'Brief lead summary.',
              paragraphs: ['Full article body content goes here.'],
            };
            onChangeArticles([created, ...articles]);
            setSelectedSlug(newSlug);
          }}
        >
          + New Article
        </button>
      </div>

      <div className={styles.splitEditor}>
        <div className={styles.listColumn}>
          {articles.map((art) => (
            <div
              key={art.slug}
              className={`${styles.projectRowCard} ${
                active?.slug === art.slug ? styles.projectRowActive : ''
              }`}
              onClick={() => setSelectedSlug(art.slug)}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{art.title}</div>
                <div className={styles.mutedText} style={{ fontSize: '12px' }}>
                  {art.category} · {art.date}
                </div>
              </div>
            </div>
          ))}
        </div>

        {active ? (
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <a
                href={`/blog/${active.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.mutedText}
                style={{ textDecoration: 'underline' }}
              >
                Open /blog/{active.slug} ↗
              </a>
              <button
                type="button"
                className={styles.btnDanger}
                onClick={() => onChangeArticles(articles.filter((a) => a.slug !== active.slug))}
              >
                Delete Article
              </button>
            </div>
            <div className={styles.formGrid}>
              <div className={`${styles.formField} ${styles.formFieldFull}`}>
                <label className={styles.label} htmlFor="art-title">
                  Article Title
                </label>
                <input
                  id="art-title"
                  className={styles.input}
                  value={active.title}
                  onChange={(e) => updateArticle(active.slug, { title: e.target.value })}
                />
              </div>
              <div className={styles.formField}>
                <label className={styles.label} htmlFor="art-category">
                  Category
                </label>
                <select
                  id="art-category"
                  className={styles.select}
                  value={active.category}
                  onChange={(e) =>
                    updateArticle(active.slug, {
                      category: e.target.value as 'Case studies' | 'Blog',
                    })
                  }
                >
                  <option value="Case studies">Case studies</option>
                  <option value="Blog">Blog</option>
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.label} htmlFor="art-date">
                  Date &amp; Read Time
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    id="art-date"
                    className={styles.input}
                    value={active.date}
                    onChange={(e) => updateArticle(active.slug, { date: e.target.value })}
                  />
                  <input
                    aria-label="Article read time"
                    className={styles.input}
                    value={active.readTime}
                    onChange={(e) => updateArticle(active.slug, { readTime: e.target.value })}
                  />
                </div>
              </div>
              <div className={styles.formFieldFull}>
                <MediaFieldInput
                  label="Cover Photo"
                  value={active.imageUrl}
                  onChange={(url) => updateArticle(active.slug, { imageUrl: url })}
                  folder="blog"
                  acceptKind="image"
                  mediaItems={mediaItems}
                  onUploaded={onUploadedMedia}
                />
              </div>
              <div className={`${styles.formField} ${styles.formFieldFull}`}>
                <label className={styles.label} htmlFor="art-excerpt">
                  Excerpt
                </label>
                <textarea
                  id="art-excerpt"
                  className={styles.textarea}
                  value={active.excerpt}
                  onChange={(e) => updateArticle(active.slug, { excerpt: e.target.value })}
                />
              </div>
              <div className={`${styles.formField} ${styles.formFieldFull}`}>
                <label className={styles.label} htmlFor="art-paragraphs">
                  Paragraphs (separated by blank line)
                </label>
                <textarea
                  id="art-paragraphs"
                  className={styles.textarea}
                  style={{ minHeight: '160px' }}
                  value={active.paragraphs.join('\n\n')}
                  onChange={(e) =>
                    updateArticle(active.slug, {
                      paragraphs: e.target.value
                        .split(/\n\s*\n/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

interface AdminInquiriesAndAccessTabProps {
  inquiries: InquirySubmission[];
  onUpdateInquiryStatus: (id: string, status: InquirySubmission['status']) => void;
  onDeleteInquiry: (id: string) => void;
  lockEnabled: boolean;
  envManaged: boolean;
  onConfigurePasscode: (passcode: string | null) => Promise<void>;
  onResetDefaults: () => Promise<void>;
}

/**
 * Manages client inquiries submitted through /get-an-offer, optional Studio Passcode lock, and factory reset.
 */
export function AdminInquiriesAndAccessTab({
  inquiries,
  onUpdateInquiryStatus,
  onDeleteInquiry,
  lockEnabled,
  envManaged,
  onConfigurePasscode,
  onResetDefaults,
}: AdminInquiriesAndAccessTabProps) {
  const [newPasscode, setNewPasscode] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Project Inquiries Inbox ({inquiries.length})</h2>
            <p className={styles.mutedText}>
              Briefs submitted via /get-an-offer are stored locally inside cms-store.json.
            </p>
          </div>
        </div>

        {inquiries.length === 0 ? (
          <p className={styles.mutedText}>No project inquiries submitted yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                style={{
                  border: '1px solid var(--adm-border)',
                  borderRadius: '12px',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px' }}>
                  <div>
                    <strong>{inq.fullName}</strong>{' '}
                    {inq.company ? <span className={styles.mutedText}>· {inq.company}</span> : null}
                    <div className={styles.mutedText}>
                      {inq.email} · {inq.phone} · {new Date(inq.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <select
                      aria-label={`Inquiry status for ${inq.fullName}`}
                      className={styles.select}
                      style={{ width: 'auto' }}
                      value={inq.status}
                      onChange={(e) =>
                        onUpdateInquiryStatus(inq.id, e.target.value as InquirySubmission['status'])
                      }
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button
                      type="button"
                      className={styles.btnDanger}
                      onClick={() => onDeleteInquiry(inq.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: '13px' }}>
                  <strong>Formats:</strong> {inq.selectedTypes.join(', ')} ·{' '}
                  <strong>Budget:</strong> {inq.budget} · <strong>Timeline:</strong> {inq.timeline} ·{' '}
                  <strong>Location:</strong> {inq.location}
                </div>
                {inq.notes ? <p className={styles.mutedText}>Notes: {inq.notes}</p> : null}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Admin Passcode Protection &amp; Recovery</h2>
            <p className={styles.mutedText}>
              Status: {lockEnabled ? 'Protected (Passcode required)' : 'Unlocked for local development'}
            </p>
          </div>
        </div>

        {envManaged ? (
          <p className={styles.mutedText}>
            Passcode lock is currently controlled by the `ADMIN_ACCESS_KEY` environment variable.
          </p>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <input
              type="password"
              aria-label="New studio admin passcode"
              className={styles.input}
              style={{ maxWidth: '280px' }}
              placeholder="Enter new admin passcode..."
              value={newPasscode}
              onChange={(e) => setNewPasscode(e.target.value)}
            />
            <button
              type="button"
              className={styles.btnPrimary}
              disabled={!newPasscode.trim()}
              onClick={async () => {
                await onConfigurePasscode(newPasscode.trim());
                setNewPasscode('');
              }}
            >
              {lockEnabled ? 'Update Passcode' : 'Enable Passcode Lock'}
            </button>
            {lockEnabled ? (
              <button
                type="button"
                className={styles.btnOutline}
                onClick={() => void onConfigurePasscode(null)}
              >
                Disable Lock
              </button>
            ) : null}
          </div>
        )}

        <div
          style={{
            marginTop: '12px',
            paddingTop: '16px',
            borderTop: '1px solid var(--adm-border)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div>
            <strong>Restore Default Seed Content</strong>
            <p className={styles.mutedText}>
              Resets text, projects, services, crew, and articles back to factory defaults (keeps uploaded media &amp; inquiries).
            </p>
          </div>
          {confirmReset ? (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className={styles.btnDanger}
                onClick={async () => {
                  await onResetDefaults();
                  setConfirmReset(false);
                }}
              >
                Confirm Reset
              </button>
              <button
                type="button"
                className={styles.btnOutline}
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={styles.btnDanger}
              onClick={() => setConfirmReset(true)}
            >
              Restore Defaults
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
