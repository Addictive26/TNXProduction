'use client';

import React, { useState } from 'react';
import { RollingPillButton } from '@/components/buttons/RollingPillButton';
import { SiteFooter } from '@/components/footer/SiteFooter';
import { useSite } from '@/components/providers/SiteProvider';
import { getProjectBySlug } from '@/data/projects';
import { routeHref } from '@/lib/assetPath';
import { ProjectItem } from '@/types/site';
import styles from './project-detail.module.scss';

/**
 * Project case study detail view matching /projects/[slug]:
 * - Center-aligned Play hero banner (Title, Subtitle, Category below)
 * - Horizontal metadata row (Client, Director, wide About summary)
 * - Services & collapsible full crew list
 * - 2-column Keep exploring showcase
 */
export function ProjectDetailClient({ project }: { project: ProjectItem }) {
  const { projects, openVideoModal, navigateWithTransition } = useSite();
  const [castExpanded, setCastExpanded] = useState(false);

  const relatedProjects = project.relatedSlugs
    .map((slug) => getProjectBySlug(slug, projects))
    .filter((item): item is ProjectItem => Boolean(item));

  const hasVideo = Boolean(project.localVideoMp4 || project.localVideoWebm) && project.mediaKind !== 'photo';

  const visibleCredits = castExpanded
    ? [...project.crewList, ...project.fullCastExtra]
    : project.crewList;

  const triggerPlay = () => {
    openVideoModal({
      title: project.title,
      subtitle: project.subtitle,
      category: project.category,
      vimeoId: project.vimeoId,
      videoMp4: project.localVideoMp4,
      videoWebm: project.localVideoWebm,
      posterUrl: project.posterUrl,
    });
  };

  return (
    <article className={styles.pageWrap}>
      <section className={styles.heroBanner}>
        <div className={styles.heroMediaBox} data-cursor="play">
          {hasVideo ? (
            <video
              key={`${project.id}-${project.localVideoMp4}-${project.localVideoWebm}`}
              className={styles.heroVideo}
              poster={project.posterUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
            >
              {project.localVideoWebm ? (
                <source src={project.localVideoWebm} type="video/webm" />
              ) : null}
              {project.localVideoMp4 ? (
                <source src={project.localVideoMp4} type="video/mp4" />
              ) : null}
            </video>
          ) : (
            <img
              src={project.posterUrl}
              alt={`${project.title}${project.subtitle ? ` — ${project.subtitle}` : ''}`}
              className={styles.heroVideo}
            />
          )}
          <div className={styles.heroScrim} aria-hidden="true" />
          <button
            type="button"
            className={styles.heroMediaHitBtn}
            aria-label={`Play ${project.title} full video`}
            onClick={triggerPlay}
          />
          <div className={styles.heroOverlay}>
            <h1 className="editorial-h1">
              {project.title}
              {project.subtitle ? (
                <>
                  <br />
                  <span className={styles.subtitleText}>{project.subtitle}</span>
                </>
              ) : null}
            </h1>
            <span className={`hero-category ${styles.categoryCenter}`}>{project.category}</span>
          </div>
        </div>
      </section>

      <div className="container-large">
        {/* Top horizontal metadata band matching live reference */}
        <section className={styles.topMetaBand} aria-label="Project overview">
          <div className={styles.metaCell}>
            <span className={styles.blockHeading}>Client</span>
            <span className={styles.metaPrimaryValue}>{project.client}</span>
          </div>

          <div className={styles.metaCell}>
            <span className={styles.blockHeading}>Director</span>
            <span className={styles.metaPrimaryValue}>{project.director}</span>
          </div>

          <div className={styles.aboutBandCell}>
            <span className={styles.blockHeading}>About</span>
            <p className={styles.aboutBandText}>{project.about}</p>
          </div>
        </section>

        <section className={styles.creditsSection} aria-label="Services and production credits">
          <div className={styles.servicesCol}>
            <h2 className={styles.blockHeading}>Services provided</h2>
            <ul className={styles.serviceList}>
              {project.servicesProvided.map((srv) => (
                <li key={srv}>{srv}</li>
              ))}
            </ul>
          </div>

          <div className={styles.creditsCol}>
            <h2 className={styles.blockHeading}>Credits</h2>
            <dl className={styles.creditList}>
              {visibleCredits.map((row, idx) => (
                <div key={`${row.role}-${idx}`} className={styles.creditRow}>
                  <dt className={styles.creditRole}>{row.role}</dt>
                  <dd className={styles.creditValue}>{row.value}</dd>
                </div>
              ))}
            </dl>

            {project.fullCastExtra.length > 0 ? (
              <div className={styles.expandAction}>
                <RollingPillButton
                  label={castExpanded ? 'Hide full cast -' : 'Explore full cast +'}
                  variant="outline-theme"
                  onClick={() => setCastExpanded((prev) => !prev)}
                />
              </div>
            ) : null}
          </div>
        </section>

        {relatedProjects.length > 0 ? (
          <section className={styles.relatedSection} aria-label="Keep exploring">
            <h2 className={styles.relatedHeading}>Keep exploring</h2>
            <div className={styles.relatedGrid}>
              {relatedProjects.map((rel) => (
                <a
                  key={rel.id}
                  href={routeHref(`/projects/${rel.slug}`)}
                  className={styles.relatedCard}
                  data-cursor="explore"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey) {
                      e.preventDefault();
                      navigateWithTransition(`/projects/${rel.slug}`);
                    }
                  }}
                >
                  <div className={styles.relatedMedia}>
                    <img src={rel.posterUrl} alt={rel.title} loading="lazy" />
                  </div>
                  <div className={styles.relatedMeta}>
                    <h3 className={styles.relatedTitle}>
                      {rel.title}
                      {rel.subtitle ? ` — ${rel.subtitle}` : ''}
                    </h3>
                  </div>
                </a>
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <SiteFooter />
    </article>
  );
}
