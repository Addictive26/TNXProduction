'use client';

import { useEffect, useState } from 'react';

export type NetworkSpeedTier = 'slow' | 'medium' | 'fast';

export type SlidePreloadMode = 'active' | 'warm-buffer' | 'warm-player' | 'metadata' | 'none';

export interface NetworkPreloadProfile {
  tier: NetworkSpeedTier;
  saveData: boolean;
  effectiveType: string;
  downlinkMbps: number | null;
  /** Number of upcoming slides (forward circular distance 1..N) to fully buffer */
  preloadAhead: number;
  /** Whether to also keep the previous slide (-1) warm for instant back navigation */
  preloadPrev: boolean;
  /** Whether remaining native videos beyond preloadAhead fetch lightweight metadata */
  preloadRestMetadata: boolean;
  /** Whether hidden YouTube/Vimeo/Drive iframes may mount before the slide becomes active */
  preloadIframes: boolean;
  /** Fallback delay (ms) before preloading if active slide has not yet fired ready */
  staggerMs: number;
}

interface NetworkInformationLike extends EventTarget {
  effectiveType?: string;
  downlink?: number;
  saveData?: boolean;
  addEventListener: (type: 'change', listener: () => void) => void;
  removeEventListener: (type: 'change', listener: () => void) => void;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
  mozConnection?: NetworkInformationLike;
  webkitConnection?: NetworkInformationLike;
}

const PROFILES: Record<NetworkSpeedTier, Omit<NetworkPreloadProfile, 'saveData' | 'effectiveType' | 'downlinkMbps'>> = {
  slow: {
    tier: 'slow',
    preloadAhead: 0,
    preloadPrev: false,
    preloadRestMetadata: false,
    preloadIframes: false,
    staggerMs: 0,
  },
  medium: {
    tier: 'medium',
    preloadAhead: 1,
    preloadPrev: false,
    preloadRestMetadata: true,
    preloadIframes: true,
    staggerMs: 1200,
  },
  fast: {
    tier: 'fast',
    preloadAhead: 2,
    preloadPrev: true,
    preloadRestMetadata: true,
    preloadIframes: true,
    staggerMs: 500,
  },
};

/**
 * Deterministic SSR-safe default profile used during server rendering & initial hydration.
 */
export const DEFAULT_PRELOAD_PROFILE: NetworkPreloadProfile = {
  ...PROFILES.medium,
  saveData: false,
  effectiveType: 'unknown',
  downlinkMbps: null,
};

function readConnection(): NetworkInformationLike | null {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as NavigatorWithConnection;
  return nav.connection ?? nav.mozConnection ?? nav.webkitConnection ?? null;
}

export function detectNetworkPreloadProfile(): NetworkPreloadProfile {
  const conn = readConnection();
  if (!conn) {
    // Browsers without Network Information API (Safari/Firefox) default to fast on desktop
    // and medium on touch/narrow viewports to avoid unnecessary mobile data usage.
    const isLikelyMobile =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(max-width: 767px)').matches ||
        window.matchMedia?.('(pointer: coarse)').matches);
    const tier: NetworkSpeedTier = isLikelyMobile ? 'medium' : 'fast';
    return {
      ...PROFILES[tier],
      saveData: false,
      effectiveType: 'unknown',
      downlinkMbps: null,
    };
  }

  const saveData = Boolean(conn.saveData);
  const effectiveType = (conn.effectiveType ?? 'unknown').toLowerCase();
  const downlinkMbps =
    typeof conn.downlink === 'number' && Number.isFinite(conn.downlink) ? conn.downlink : null;

  let tier: NetworkSpeedTier = 'fast';
  if (
    saveData ||
    effectiveType === 'slow-2g' ||
    effectiveType === '2g' ||
    (downlinkMbps !== null && downlinkMbps > 0 && downlinkMbps < 0.7)
  ) {
    tier = 'slow';
  } else if (
    effectiveType === '3g' ||
    (downlinkMbps !== null && downlinkMbps >= 0.7 && downlinkMbps < 2.5)
  ) {
    tier = 'medium';
  }

  return {
    ...PROFILES[tier],
    saveData,
    effectiveType,
    downlinkMbps,
  };
}

/**
 * Tracks visitor network conditions via the Network Information API (with safe fallbacks)
 * so hero video preloading scales automatically with internet speed and Data Saver mode.
 */
export function useNetworkPreloadProfile(): NetworkPreloadProfile {
  const [profile, setProfile] = useState<NetworkPreloadProfile>(DEFAULT_PRELOAD_PROFILE);

  useEffect(() => {
    const update = () => setProfile(detectNetworkPreloadProfile());
    update();

    const conn = readConnection();
    if (!conn) return;
    conn.addEventListener('change', update);
    return () => conn.removeEventListener('change', update);
  }, []);

  return profile;
}

/**
 * Computes the preload priority for a given hero carousel slide based on
 * circular distance from the active slide, current network tier, and user hover intent.
 */
export function getSlidePreloadMode({
  index,
  activeIndex,
  total,
  profile,
  activeReady,
  isHinted,
  isTabHidden,
  reducedMotion,
}: {
  index: number;
  activeIndex: number;
  total: number;
  profile: NetworkPreloadProfile;
  activeReady: boolean;
  isHinted: boolean;
  isTabHidden: boolean;
  reducedMotion: boolean;
}): SlidePreloadMode {
  if (index === activeIndex) return 'active';
  if (reducedMotion || isTabHidden || total <= 1) return 'none';

  // Explicit hover/focus intent on a pagination bullet starts buffering immediately
  if (isHinted && !profile.saveData) {
    return 'warm-buffer';
  }

  // Wait until active slide has started loading before competing for bandwidth
  if (!activeReady) {
    return profile.preloadRestMetadata ? 'metadata' : 'none';
  }

  if (profile.preloadAhead === 0) {
    return 'none';
  }

  const forward = (index - activeIndex + total) % total;
  const backward = (activeIndex - index + total) % total;

  if (forward === 1) {
    return 'warm-buffer';
  }
  if (forward > 1 && forward <= profile.preloadAhead) {
    return 'warm-player';
  }
  if (profile.preloadPrev && backward === 1) {
    return 'warm-player';
  }

  return profile.preloadRestMetadata ? 'metadata' : 'none';
}
