'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MOTION_TIMINGS } from '@/animations/timings';
import { useSite } from '@/components/providers/SiteProvider';
import { getHomeProjectsFromList } from '@/data/projects';
import styles from './hero.module.scss';

/**
 * Full-viewport featured project carousel matching reference & tnxproduction.pdf page 01:
 * - Top-left serif project title above uppercase tracked category label
 * - Full-bleed edge-to-edge background video/image with adjacent preloading
 * - Clickable Play cursor canvas launching VideoModal (which holds Learn more navigation)
 * - Bottom 6-project pagination with label ABOVE active 2px linear underline progress bar
 */
export function HeroCarousel() {
  const { config, projects, menuOpen, activeVideoModal, openVideoModal, prefersReducedMotion } =
    useSite();

  const homeProjects = getHomeProjectsFromList(projects, config.presetKey);
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = homeProjects.length > 0 ? Math.min(activeIndex, homeProjects.length - 1) : 0;
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const progressTweenRef = useRef<gsap.core.Tween | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const activeProject = homeProjects[safeIndex] ?? homeProjects[0];

  const goToSlide = useCallback(
    (nextIndex: number) => {
      if (homeProjects.length === 0) return;
      const wrapped = (nextIndex + homeProjects.length) % homeProjects.length;
      setActiveIndex(wrapped);
    },
    [homeProjects.length]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    if (prefersReducedMotion) {
      gsap.set(track, { xPercent: -safeIndex * 100 });
      return;
    }

    gsap.to(track, {
      xPercent: -safeIndex * 100,
      duration: MOTION_TIMINGS.heroSlider.slideDurationMs / 1000,
      ease: MOTION_TIMINGS.heroSlider.slideEase,
    });
  }, [safeIndex, prefersReducedMotion]);

  useEffect(() => {
    progressTweenRef.current?.kill();
    progressTweenRef.current = null;

    progressRefs.current.forEach((bar, idx) => {
      if (!bar) return;
      gsap.killTweensOf(bar);
      if (idx < safeIndex) {
        gsap.set(bar, { scaleX: 1, transformOrigin: 'left center' });
      } else {
        gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });
      }
    });

    const currentBar = progressRefs.current[safeIndex];
    if (!currentBar) return;

    if (prefersReducedMotion) {
      gsap.set(currentBar, { scaleX: 1 });
      return;
    }

    if (menuOpen || activeVideoModal !== null) {
      return;
    }

    progressTweenRef.current = gsap.fromTo(
      currentBar,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: MOTION_TIMINGS.heroSlider.progressTotalMs / 1000,
        ease: 'none',
        onComplete: () => {
          goToSlide(safeIndex + 1);
        },
      }
    );

    return () => {
      progressTweenRef.current?.kill();
    };
  }, [safeIndex, goToSlide, menuOpen, activeVideoModal, prefersReducedMotion]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (menuOpen || activeVideoModal !== null) return;
      if (e.key === 'ArrowRight') {
        goToSlide(safeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        goToSlide(safeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [safeIndex, goToSlide, menuOpen, activeVideoModal]);

  const handleOpenActiveModal = () => {
    if (!activeProject) return;
    openVideoModal({
      title: activeProject.title,
      subtitle: activeProject.subtitle,
      category: activeProject.category,
      vimeoId: activeProject.vimeoId,
      videoMp4: activeProject.localVideoMp4,
      videoWebm: activeProject.localVideoWebm,
      posterUrl: activeProject.posterUrl,
      learnMoreHref: `/projects/${activeProject.slug}`,
    });
  };

  return (
    <section
      className={styles.heroSection}
      aria-label="Featured productions showcase"
      data-testid="hero-carousel"
      onPointerDown={(e) => {
        touchStartXRef.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (touchStartXRef.current === null) return;
        const delta = e.clientX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(delta) > 48) {
          goToSlide(delta < 0 ? safeIndex + 1 : safeIndex - 1);
        }
      }}
    >
      {/* Behind-stage semantic H1 matching exact reference DOM structure & curtain statement */}
      <div className={styles.fakeHeroWrap}>
        <h1 className="editorial-h1">{config.preloaderHeadline}</h1>
      </div>

      {/* Horizontal slide track */}
      <div ref={trackRef} className={styles.slideTrack}>
        {homeProjects.map((project, idx) => {
          const isCurrent = idx === safeIndex;
          const isAdjacent =
            Math.abs(idx - safeIndex) <= 1 ||
            (safeIndex === 0 && idx === homeProjects.length - 1) ||
            (safeIndex === homeProjects.length - 1 && idx === 0);

          return (
            <article
              key={project.id}
              className={`${styles.slide} ${isCurrent ? styles.slideActive : ''}`}
              aria-hidden={!isCurrent}
              data-testid={`hero-slide-${idx}`}
            >
              <div
                className={styles.mediaTrigger}
                data-cursor="play"
                role="button"
                tabIndex={isCurrent ? 0 : -1}
                aria-label={`Play video for ${project.title}${project.subtitle ? ` ${project.subtitle}` : ''}`}
                onClick={() => {
                  if (isCurrent) handleOpenActiveModal();
                }}
                onKeyDown={(e) => {
                  if (isCurrent && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    handleOpenActiveModal();
                  }
                }}
              >
                {project.mediaKind === 'photo' || (!project.localVideoMp4 && !project.localVideoWebm) ? (
                  <img
                    src={project.posterUrl}
                    alt={`${project.title} showcase frame`}
                    className={styles.bgMedia}
                    loading="eager"
                  />
                ) : isAdjacent ? (
                  <video
                    key={`${project.id}-${project.localVideoMp4}-${project.localVideoWebm}`}
                    className={styles.bgMedia}
                    poster={project.posterUrl}
                    autoPlay={isCurrent && !prefersReducedMotion}
                    muted
                    loop
                    playsInline
                    preload={isCurrent ? 'auto' : 'metadata'}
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
                    alt={`${project.title} showcase backdrop`}
                    className={styles.bgMedia}
                    loading="lazy"
                  />
                )}
                <div className={styles.vignette} aria-hidden="true" />
              </div>

              <div className={styles.slideContent}>
                <div className={styles.topLeftMeta}>
                  <h2 className="hero-slide-title">
                    <span className={styles.titlePrimary}>{project.title}</span>
                    {project.subtitle ? (
                      <>
                        <br />
                        <span
                          className={
                            config.presetKey === 'tnxproduction'
                              ? styles.titlePrimary
                              : styles.titleSubtitle
                          }
                        >
                          {project.subtitle}
                        </span>
                      </>
                    ) : null}
                  </h2>
                  <span className={`hero-category ${styles.categoryBelow}`}>{project.category}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom 6-project synchronized bullet pagination */}
      <nav className={styles.paginationWrap} aria-label="Featured projects pagination">
        <div className={styles.paginationGrid}>
          {homeProjects.map((project, idx) => {
            const isCurrent = idx === safeIndex;
            const visibleLabel = project.paginationLabel ?? project.title;
            const fullLabel = project.subtitle ? `${project.title} — ${project.subtitle}` : project.title;
            const ariaLabel =
              visibleLabel === project.title ? `View slide ${idx + 1}: ${fullLabel}` : `${visibleLabel}: ${fullLabel}`;
            return (
              <button
                key={project.id}
                type="button"
                className={`${styles.bullet} ${isCurrent ? styles.bulletActive : ''}`}
                aria-label={ariaLabel}
                aria-current={isCurrent ? 'true' : undefined}
                data-testid={`hero-bullet-${idx}`}
                onClick={() => goToSlide(idx)}
              >
                <span className={styles.bulletLabel}>{visibleLabel}</span>
                <span className={styles.bulletTrack} aria-hidden="true">
                  <span
                    ref={(el) => {
                      progressRefs.current[idx] = el;
                    }}
                    className={styles.bulletFill}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </section>
  );
}
