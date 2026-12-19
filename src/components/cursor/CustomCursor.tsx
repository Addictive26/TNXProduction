'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { MOTION_TIMINGS } from '@/animations/timings';
import { ArrowsDragIcon } from '@/components/icons/BrandIcons';
import { useSite } from '@/components/providers/SiteProvider';

/**
 * Global custom pointer follower displaying contextual Play, Explore, and Drag states
 * driven directly via GSAP quickTo transforms without per-frame React state updates.
 */
export function CustomCursor() {
  const { cursorMode, setCursorMode, prefersReducedMotion, isAdminRoute } = useSite();
  const cursorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion || isAdminRoute) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const el = cursorRef.current;
    if (!el) return;

    gsap.set(el, { x: -120, y: -120, xPercent: -50, yPercent: -50 });

    const xTo = gsap.quickTo(el, 'x', {
      duration: MOTION_TIMINGS.customCursor.followDurationSec,
      ease: MOTION_TIMINGS.customCursor.followEase,
    });
    const yTo = gsap.quickTo(el, 'y', {
      duration: MOTION_TIMINGS.customCursor.followDurationSec,
      ease: MOTION_TIMINGS.customCursor.followEase,
    });

    const handlePointerMove = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target as HTMLElement | null;
      const trigger = target?.closest?.('[data-cursor]') as HTMLElement | null;
      const modeAttr = trigger?.getAttribute('data-cursor');
      if (modeAttr === 'play' || modeAttr === 'explore' || modeAttr === 'drag') {
        setCursorMode(modeAttr);
      } else {
        setCursorMode('default');
      }
    };

    const handlePointerLeave = () => {
      setCursorMode('default');
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [prefersReducedMotion, setCursorMode]);

  const modeClass =
    cursorMode === 'play'
      ? 'is--play'
      : cursorMode === 'explore'
        ? 'is--explore'
        : cursorMode === 'drag'
          ? 'is--drag'
          : '';

  if (isAdminRoute) return null;

  return (
    <div className="cursor-wrapper" aria-hidden="true">
      <div ref={cursorRef} className={`cursor ${modeClass}`}>
        <span className="curosor-text is--play">Play</span>
        <span className="curosor-text is--explore">Explore</span>
        <span className="curosor-text is--drag">
          <ArrowsDragIcon />
        </span>
      </div>
    </div>
  );
}
