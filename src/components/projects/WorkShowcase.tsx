'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SiteFooter } from '@/components/footer/SiteFooter';
import {
  WorkHeaderDialIcon,
  WorkPhotoModeIcon,
  WorkVideoModeIcon,
} from '@/components/icons/BrandIcons';
import { useSite } from '@/components/providers/SiteProvider';
import { getWorkProjectsFromList } from '@/data/projects';
import { routeHref } from '@/lib/assetPath';
import { resolveProjectPosterUrl, resolveVideoPlayback } from '@/lib/videoSource';
import { ProjectItem } from '@/types/site';
import styles from './work.module.scss';

function WorkCard({
  project,
  mediaMode,
}: {
  project: ProjectItem;
  mediaMode: 'video' | 'photo';
}) {
  const { navigateWithTransition, prefersReducedMotion } = useSite();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const resolvedPoster = resolveProjectPosterUrl(
    project.posterUrl,
    project.localVideoMp4,
    project.localVideoWebm
  );
  const videoPlayback = resolveVideoPlayback(
    project.localVideoMp4,
    project.localVideoWebm,
    project.vimeoId
  );

  const allowVideoPreview =
    mediaMode === 'video' &&
    project.mediaKind !== 'photo' &&
    videoPlayback.kind === 'native';

  const handleEnter = () => {
    setHovered(true);
    if (allowVideoPreview && !prefersReducedMotion) {
      videoRef.current?.play().catch(() => {});
    }
  };

  const handleLeave = () => {
    setHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <a
      href={routeHref(`/projects/${project.slug}`)}
      className={styles.card}
      data-cursor="explore"
      data-testid={`work-card-${project.slug}`}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          navigateWithTransition(`/projects/${project.slug}`);
        }
      }}
    >
      <div className={styles.mediaBox}>
        {resolvedPoster ? (
          <img
            src={resolvedPoster}
            alt={`${project.title}${project.subtitle ? ` — ${project.subtitle}` : ''}`}
            className={styles.posterImg}
            loading="lazy"
          />
        ) : null}
        {allowVideoPreview && videoPlayback.kind === 'native' ? (
          <video
            key={`${project.id}-${videoPlayback.mp4}-${videoPlayback.webm}`}
            ref={videoRef}
            className={`${styles.hoverVideo} ${hovered || !resolvedPoster ? styles.videoVisible : ''}`}
            poster={resolvedPoster || undefined}
            muted
            loop
            playsInline
            preload={resolvedPoster ? 'none' : 'metadata'}
            aria-hidden="true"
          >
            {videoPlayback.webm ? (
              <source src={videoPlayback.webm} type="video/webm" />
            ) : null}
            {videoPlayback.mp4 ? (
              <source src={videoPlayback.mp4} type="video/mp4" />
            ) : null}
          </video>
        ) : null}
        <div className={styles.cardScrim} aria-hidden="true" />
      </div>

      <div className={styles.captionWrap}>
        <h2 className={styles.cardTitle}>{project.title}</h2>
        <span className={styles.cardRevealMeta}>
          {project.subtitle ? `${project.subtitle} · ` : ''}
          {mediaMode === 'photo' ? 'Photography' : project.category}
        </span>
      </div>
    </a>
  );
}

/**
 * Portfolio showcase reproducing tnxproduction.pdf pp. 05–08 (Light & Dark):
 * - "Explore [O-Dial]ur work" serif heading with rotatable O Dial icon
 * - Video / Photo switcher icons directly below heading
 * - Inline top frosted pill filter bar (All, Documentary, Commercial, Music, Architectural, Doctor, F&B)
 * - 3-col desktop / 2-col tablet / 1-col mobile grid with hover metadata lift & preview video
 */
export function WorkShowcase() {
  const { config, projects, darkMode, scrollToTop } = useSite();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [mediaMode, setMediaMode] = useState<'video' | 'photo'>('video');
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [thumbStyle, setThumbStyle] = useState<{ left: number; width: number }>({
    left: 4,
    width: 72,
  });

  const categories = config.workCategories;
  const catalogProjects = useMemo(
    () => getWorkProjectsFromList(projects, config.presetKey, mediaMode),
    [projects, config.presetKey, mediaMode]
  );

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return catalogProjects;
    const directMatches = catalogProjects.filter(
      (p) => p.category.toLowerCase() === activeCategory.toLowerCase()
    );
    if (directMatches.length > 0) return directMatches;
    return catalogProjects.slice(0, 3);
  }, [activeCategory, catalogProjects]);

  useEffect(() => {
    const activeIndex = categories.indexOf(activeCategory);
    const btn = pillRefs.current[activeIndex >= 0 ? activeIndex : 0];
    if (!btn) return;

    const updateThumb = () => {
      setThumbStyle({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    updateThumb();
    const raf = window.requestAnimationFrame(updateThumb);
    window.addEventListener('resize', updateThumb);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateThumb);
    };
  }, [activeCategory, categories, mediaMode]);

  const handleSelectCategory = (cat: string) => {
    setActiveCategory(cat);
    if (config.workFilterPosition === 'bottom') {
      scrollToTop(false);
    }
  };

  const isTopFilter = config.workFilterPosition === 'top';
  const dialAngle = mediaMode === 'photo' ? 35 : 0;

  const filterBar = (
    <nav
      className={isTopFilter ? styles.filterTopWrap : styles.filterDock}
      aria-label="Filter projects by category"
    >
      <div className={styles.filterTrack} role="tablist" aria-label="Project categories">
        <span
          className={styles.dynamicPill}
          aria-hidden="true"
          style={{
            transform: `translateX(${thumbStyle.left}px)`,
            width: `${thumbStyle.width}px`,
          }}
        />
        {categories.map((cat, idx) => {
          const isSelected = cat === activeCategory;
          return (
            <button
              key={cat}
              ref={(el) => {
                pillRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`${styles.filterBtn} ${isSelected ? styles.filterActive : ''}`}
              data-testid={`work-filter-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              onClick={() => handleSelectCategory(cat)}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </nav>
  );

  return (
    <div className={`${styles.pageWrap} ${isTopFilter ? styles.pageWrapTopFilter : ''}`}>
      <div className="container-large">
        <header className={`${styles.pageHeader} ${isTopFilter ? styles.pageHeaderCompact : ''}`}>
          {config.workHeaderDial ? (
            <h1 className={`editorial-h1 ${styles.workDialHeading}`} aria-label={config.workHeading}>
              <span>Explore </span>
              <span className={styles.ourToken}>
                <span
                  className={styles.dialInlineWrap}
                  style={{ transform: `rotate(${dialAngle}deg)` }}
                  aria-hidden="true"
                >
                  <WorkHeaderDialIcon darkMode={darkMode} className={styles.dialInlineSvg} />
                </span>
                <span className="sr-only">o</span>
                <span>ur</span>
              </span>
              <span> work</span>
            </h1>
          ) : (
            <h1 className="editorial-h1">{config.workHeading}</h1>
          )}

          {config.workMediaToggle ? (
            <div className={styles.mediaToggleRow} role="group" aria-label="Work media format">
              <button
                type="button"
                className={`${styles.mediaModeBtn} ${mediaMode === 'video' ? styles.mediaModeActive : ''}`}
                aria-pressed={mediaMode === 'video'}
                aria-label="Video productions"
                data-testid="work-mode-video"
                onClick={() => setMediaMode('video')}
              >
                <WorkVideoModeIcon darkMode={darkMode} />
              </button>
              <button
                type="button"
                className={`${styles.mediaModeBtn} ${mediaMode === 'photo' ? styles.mediaModeActive : ''}`}
                aria-pressed={mediaMode === 'photo'}
                aria-label="Photography series"
                data-testid="work-mode-photo"
                onClick={() => setMediaMode('photo')}
              >
                <WorkPhotoModeIcon darkMode={darkMode} />
              </button>
            </div>
          ) : null}

          {isTopFilter ? filterBar : null}
        </header>

        <div
          className={`${styles.grid} ${isTopFilter ? styles.gridThreeColDesktop : ''}`}
          data-testid="work-grid"
        >
          {filteredProjects.map((project) => (
            <WorkCard key={`${mediaMode}-${project.id}`} project={project} mediaMode={mediaMode} />
          ))}
        </div>
      </div>

      {!isTopFilter ? filterBar : null}

      <SiteFooter />
    </div>
  );
}
