'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { MOTION_TIMINGS } from '@/animations/timings';
import { TransitionCurveSvg } from '@/components/icons/BrandIcons';
import { useSite } from '@/components/providers/SiteProvider';
import styles from './transition.module.scss';

/**
 * Full-viewport curved transition curtain (#262626 + Transition-end SVG) coordinating
 * first-load reveal (900ms) and route-to-route wipes (1000ms exit -> 900ms enter).
 */
export function PageTransitionOverlay() {
  const { transitionPhase, prefersReducedMotion, config, isHomeRoute, isAdminRoute } = useSite();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const blockRef = useRef<HTMLDivElement | null>(null);
  const hasPlayedInitialRef = useRef(false);

  useEffect(() => {
    const rootEl = rootRef.current;
    const blockEl = blockRef.current;
    if (!rootEl || !blockEl) return;

    if (prefersReducedMotion || isAdminRoute) {
      gsap.set(rootEl, { autoAlpha: 0, display: 'none' });
      return;
    }

    gsap.killTweensOf([rootEl, blockEl]);

    if (transitionPhase === 'initial-intro' && !hasPlayedInitialRef.current) {
      hasPlayedInitialRef.current = true;
      // Start covering the screen, reveal downward/upward after initial mount frame
      gsap.set(rootEl, { display: 'flex', autoAlpha: 1 });
      gsap.set(blockEl, { yPercent: 0 });
      gsap.to(blockEl, {
        yPercent: -125,
        duration: MOTION_TIMINGS.pageTransition.introDurationMs / 1000,
        ease: MOTION_TIMINGS.pageTransition.ease,
        delay: 0.14,
        onComplete: () => {
          gsap.set(rootEl, { display: 'none', autoAlpha: 0 });
        },
      });
      return;
    }

    if (transitionPhase === 'exiting') {
      gsap.set(rootEl, { display: 'flex', autoAlpha: 1 });
      gsap.fromTo(
        blockEl,
        { yPercent: 120 },
        {
          yPercent: 0,
          duration: MOTION_TIMINGS.pageTransition.exitDurationMs / 1000,
          ease: MOTION_TIMINGS.pageTransition.ease,
        }
      );
      return;
    }

    if (transitionPhase === 'entering') {
      gsap.set(rootEl, { display: 'flex', autoAlpha: 1 });
      gsap.fromTo(
        blockEl,
        { yPercent: 0 },
        {
          yPercent: -125,
          duration: MOTION_TIMINGS.pageTransition.introDurationMs / 1000,
          ease: MOTION_TIMINGS.pageTransition.ease,
          onComplete: () => {
            gsap.set(rootEl, { display: 'none', autoAlpha: 0 });
          },
        }
      );
      return;
    }

    if (transitionPhase === 'idle') {
      gsap.set(rootEl, { display: 'none', autoAlpha: 0 });
    }
  }, [transitionPhase, prefersReducedMotion, isAdminRoute]);

  return (
    <div
      ref={rootRef}
      className={styles.transitionWrapper}
      aria-hidden="true"
      data-testid="page-transition"
      data-phase={transitionPhase}
    >
      <div ref={blockRef} className={styles.transitionBlock}>
        <div className={styles.transitionCurveTop}>
          <TransitionCurveSvg className={styles.curveSvg} />
        </div>
        <div className={styles.transitionFill}>
          {config.preloaderStyle === 'wordmark' ? (
            <p className={styles.introWordmark}>{config.preloaderHeadline}</p>
          ) : isHomeRoute && transitionPhase === 'initial-intro' ? (
            <p className={styles.introStatement}>{config.preloaderHeadline}</p>
          ) : null}
        </div>
        <div className={styles.transitionCurveBottom}>
          <TransitionCurveSvg className={`${styles.curveSvg} ${styles.curveFlip}`} />
        </div>
      </div>
    </div>
  );
}
