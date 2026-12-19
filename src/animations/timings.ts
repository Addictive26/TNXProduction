/**
 * Centralized reverse-engineered animation parameters measured on https://www.handplayed.co/
 * Classifications reflect direct empirical verification documented in ANIMATION_INVENTORY.md.
 */
export const MOTION_TIMINGS = {
  pageTransition: {
    introDurationMs: 900,
    exitDurationMs: 1000,
    ease: 'power3.inOut',
    bezier: 'cubic-bezier(0.76, 0, 0.24, 1)',
    classification: 'VERIFIED' as const,
  },
  heroSlider: {
    dwellMs: 5000,
    slideDurationMs: 700,
    progressTotalMs: 5700,
    progressEase: 'power1.inOut',
    slideEase: 'power3.out',
    classification: 'VERIFIED' as const,
  },
  fullscreenMenu: {
    linkRevealDurationSec: 1.1,
    linkRevealStartDelayMs: 220,
    linkStaggerSec: 0.08,
    linkEase: 'expo.out',
    siblingDimDurationMs: 250,
    siblingDimOpacity: 0.3,
    classification: 'VERIFIED' as const,
  },
  customCursor: {
    followDurationSec: 0.14,
    followEase: 'power3.out',
    morphDurationMs: 500,
    morphBezier: 'cubic-bezier(0.165, 0.84, 0.44, 1)',
    opacityDurationMs: 200,
    idleSizePx: 10,
    expandedSizePx: 60,
    classification: 'VERIFIED' as const,
  },
  rollingButton: {
    durationSec: 0.38,
    ease: 'power3.out',
    classification: 'VERIFIED' as const,
  },
  videoModal: {
    fadeDurationMs: 400,
    classification: 'VERIFIED' as const,
  },
  workCard: {
    captionDurationMs: 400,
    bezier: 'cubic-bezier(0.165, 0.84, 0.44, 1)',
    classification: 'VERIFIED' as const,
  },
  themeDial: {
    hoverRotateDeg: 45,
    durationMs: 800,
    bezier: 'cubic-bezier(0.23, 1, 0.32, 1)',
    classification: 'VERIFIED' as const,
  },
  lenisScroll: {
    durationSec: 1.2,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 2,
    classification: 'VERIFIED' as const,
  },
} as const;
