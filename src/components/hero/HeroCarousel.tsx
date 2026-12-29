'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { MOTION_TIMINGS } from '@/animations/timings';
import { SmartVideoBackdrop } from '@/components/media/SmartVideoBackdrop';
import { useSite } from '@/components/providers/SiteProvider';
import { getHomeProjectsFromList } from '@/data/projects';
import {
  detectNetworkPreloadProfile,
  getSlidePreloadMode,
  useNetworkPreloadProfile,
} from '@/lib/networkProfile';
import { collectVideoPreconnectOrigins, resolveProjectPosterUrl } from '@/lib/videoSource';
import styles from './hero.module.scss';

/**
 * Full-viewport featured project carousel matching reference & tnxproduction.pdf page 01:
 * - Top-left serif project title above uppercase tracked category label
 * - Adaptive network-speed video & embed preloading so slides play instantly on arrival
 *   (fast: +2 & -1 preloaded, medium/3g: +1 buffered, slow/2g/saveData: active slide + posters only)
 * - Hover/focus intent preloading on pagination bullets for near-instant jumps
 * - Clickable Play cursor canvas launching VideoModal (which holds Learn more navigation)
 * - Bottom 6-project pagination with label ABOVE active 2px linear underline progress bar
 */
export function HeroCarousel() {
  const { config, projects, menuOpen, activeVideoModal, openVideoModal, prefersReducedMotion } =
    useSite();

  const homeProjects = useMemo(
    () => getHomeProjectsFromList(projects, config.presetKey),
    [projects, config.presetKey]
  );

  const networkProfile = useNetworkPreloadProfile();
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = homeProjects.length > 0 ? Math.min(activeIndex, homeProjects.length - 1) : 0;
  const [readySlideIndex, setReadySlideIndex] = useState<number | null>(null);
  const [hintedIndices, setHintedIndices] = useState<number[]>([]);
  const [isTabHidden, setIsTabHidden] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const progressTweenRef = useRef<gsap.core.Tween | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const activeProject = homeProjects[safeIndex] ?? homeProjects[0];
  const activeReady = readySlideIndex === safeIndex;

  const goToSlide = useCallback(
    (nextIndex: number) => {
      if (homeProjects.length === 0) return;
      const wrapped = (nextIndex + homeProjects.length) % homeProjects.length;
      setActiveIndex(wrapped);
    },
    [homeProjects.length]
  );

  const hintSlide = useCallback((idx: number) => {
    setHintedIndices((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  }, []);

  const handleActiveReady = useCallback(() => {
    setReadySlideIndex(safeIndex);
  }, [safeIndex]);

  // Safety fallback so slow third-party embeds never block preloading the next slide indefinitely
  useEffect(() => {
    if (activeReady || networkProfile.staggerMs <= 0 || prefersReducedMotion) return;
    const timer = window.setTimeout(() => {
      setReadySlideIndex(safeIndex);
    }, networkProfile.staggerMs);
    return () => window.clearTimeout(timer);
  }, [safeIndex, activeReady, networkProfile.staggerMs, prefersReducedMotion]);

  // Pause background preloading while the browser tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => setIsTabHidden(document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Preconnect external video origins (YouTube, Vimeo, Drive, CDNs) upfront
  useEffect(() => {
    if (typeof document === 'undefined' || detectNetworkPreloadProfile().saveData) return;
    const origins = collectVideoPreconnectOrigins(homeProjects);
    for (const origin of origins) {
      const selector = `link[rel="preconnect"][href="${origin}"]`;
      if (document.head.querySelector(selector)) continue;
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = origin;
      link.crossOrigin = 'anonymous';
      link.setAttribute('data-tnx-preconnect', 'true');
      document.head.appendChild(link);
    }
  }, [homeProjects, networkProfile.saveData]);

  // Warm lightweight poster stills for every hero slide once active slide is ready
  useEffect(() => {
    if (!activeReady || networkProfile.saveData || isTabHidden) return;
    for (const project of homeProjects) {
      const poster = resolveProjectPosterUrl(
        project.posterUrl,
        project.localVideoMp4,
        project.localVideoWebm
      );
      if (poster) {
        const img = new window.Image();
        img.decoding = 'async';
        img.src = poster;
      }
    }
  }, [activeReady, homeProjects, networkProfile.saveData, isTabHidden]);

  // Horizontal carousel slide animation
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

  // Bottom linear progress underline synchronized with active slide auto-advance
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
      data-network-tier={networkProfile.tier}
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
          const isHinted = hintedIndices.includes(idx);
          const preloadMode = getSlidePreloadMode({
            index: idx,
            activeIndex: safeIndex,
            total: homeProjects.length,
            profile: networkProfile,
            activeReady,
            isHinted,
            isTabHidden,
            reducedMotion: prefersReducedMotion,
          });
          const effectivePoster = resolveProjectPosterUrl(
            project.posterUrl,
            project.localVideoMp4,
            project.localVideoWebm
          );
          const shouldMountBackdrop = project.mediaKind !== 'photo' && preloadMode !== 'none';
          const allowIframe =
            isCurrent || isHinted || (networkProfile.preloadIframes && preloadMode !== 'metadata');

          return (
            <article
              key={project.id}
              className={`${styles.slide} ${isCurrent ? styles.slideActive : ''}`}
              aria-hidden={!isCurrent}
              data-testid={`hero-slide-${idx}`}
              data-preload-mode={preloadMode}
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
                {shouldMountBackdrop ? (
                  <SmartVideoBackdrop
                    title={project.title}
                    videoMp4={project.localVideoMp4}
                    videoWebm={project.localVideoWebm}
                    vimeoId={project.vimeoId}
                    posterUrl={project.posterUrl}
                    className={styles.bgMedia}
                    autoPlay={isCurrent}
                    mountIframe={allowIframe}
                    preloadMode={preloadMode}
                    reducedMotion={prefersReducedMotion}
                    onReady={isCurrent ? handleActiveReady : undefined}
                  />
                ) : effectivePoster ? (
                  <img
                    src={effectivePoster}
                    alt={`${project.title} showcase frame`}
                    className={styles.bgMedia}
                    loading={isCurrent ? 'eager' : 'lazy'}
                  />
                ) : null}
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
                onMouseEnter={() => hintSlide(idx)}
                onFocus={() => hintSlide(idx)}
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
