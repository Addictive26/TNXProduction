'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { MOTION_TIMINGS } from '@/animations/timings';
import { AWARDS, CREW_MEMBERS, TESTIMONIALS, TNX_CREW_MEMBERS, TNX_TESTIMONIALS } from '@/data/about';
import { ARTICLES } from '@/data/blog';
import { buildDefaultProjectsCatalog } from '@/data/projects';
import { SERVICE_PHASES } from '@/data/services';
import { SITE_PRESETS } from '@/data/siteConfig';
import { IS_STATIC_EXPORT, prefixCmsPublicData } from '@/lib/assetPath';
import {
  ArticleItem,
  AwardItem,
  BrandPresetKey,
  CmsPublicData,
  CrewMember,
  CursorMode,
  ProjectItem,
  ServicePhase,
  SiteConfig,
  TestimonialItem,
} from '@/types/site';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export interface VideoModalPayload {
  title: string;
  subtitle?: string;
  category?: string;
  vimeoId?: string;
  videoMp4: string;
  videoWebm?: string;
  posterUrl: string;
  learnMoreHref?: string;
}

export type TransitionPhase = 'initial-intro' | 'idle' | 'exiting' | 'entering';

interface SiteContextValue {
  config: SiteConfig;
  cmsData: CmsPublicData;
  refreshCms: () => Promise<void>;
  projects: ProjectItem[];
  servicePhases: ServicePhase[];
  crewMembers: CrewMember[];
  testimonials: TestimonialItem[];
  awards: AwardItem[];
  articles: ArticleItem[];
  setPresetKey: (key: BrandPresetKey) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  cursorMode: CursorMode;
  setCursorMode: (mode: CursorMode) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  toggleMenu: () => void;
  activeVideoModal: VideoModalPayload | null;
  openVideoModal: (payload: VideoModalPayload) => void;
  closeVideoModal: () => void;
  transitionPhase: TransitionPhase;
  navigateWithTransition: (href: string) => void;
  scrollToTop: (immediate?: boolean) => void;
  prefersReducedMotion: boolean;
  isHomeRoute: boolean;
  isAdminRoute: boolean;
}

function createClientFallbackCms(): CmsPublicData {
  return prefixCmsPublicData({
    version: 1,
    updatedAt: '',
    sitePresets: SITE_PRESETS,
    projects: buildDefaultProjectsCatalog(),
    servicePhases: SERVICE_PHASES,
    crewMembers: { handplayed: CREW_MEMBERS, tnxproduction: TNX_CREW_MEMBERS },
    testimonials: { handplayed: TESTIMONIALS, tnxproduction: TNX_TESTIMONIALS },
    awards: AWARDS,
    articles: ARTICLES,
  });
}

const SiteContext = createContext<SiteContextValue | null>(null);

const THEME_COOKIE_NAME = 'hp_theme_mode';

function readCookieTheme(): boolean | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${THEME_COOKIE_NAME}=([^;]*)`));
  if (!match) return null;
  return match[1] === 'dark';
}

function writeCookieTheme(isDark: boolean) {
  if (typeof document === 'undefined') return;
  document.cookie = `${THEME_COOKIE_NAME}=${isDark ? 'dark' : 'light'}; path=/; max-age=31536000; SameSite=Lax`;
  try {
    window.localStorage.setItem(THEME_COOKIE_NAME, isDark ? 'dark' : 'light');
  } catch {
    // Ignore storage restriction errors in sandboxed contexts.
  }
}

/**
 * Provides global brand configuration, dark/light theme persistence, custom cursor mode,
 * Lenis smooth scrolling synced with GSAP ScrollTrigger, fullscreen menu & modal state,
 * and coordinated page transitions across all routes.
 */
export function SiteProvider({
  children,
  initialCms,
}: {
  children: React.ReactNode;
  initialCms?: CmsPublicData;
}) {
  const pathname = usePathname() || '/home';
  const router = useRouter();
  const isHomeRoute = pathname === '/' || pathname === '/home';
  const isAdminRoute = pathname.startsWith('/admin');

  const [cmsData, setCmsData] = useState<CmsPublicData>(() => initialCms ?? createClientFallbackCms());
  const [presetKey, setPresetKey] = useState<BrandPresetKey>(
    process.env.NEXT_PUBLIC_SITE_PRESET === 'handplayed' ? 'handplayed' : 'tnxproduction'
  );
  const [darkMode, setDarkMode] = useState(false);
  const [cursorMode, setCursorMode] = useState<CursorMode>('default');
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeVideoModal, setActiveVideoModal] = useState<VideoModalPayload | null>(null);
  const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>(
    isAdminRoute ? 'idle' : 'initial-intro'
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const navTimerRef = useRef<number | null>(null);
  const introTimerRef = useRef<number | null>(null);
  const lastFocusedBeforeModalRef = useRef<HTMLElement | null>(null);
  const prevPathnameRef = useRef<string>(pathname);

  const refreshCms = useCallback(async () => {
    if (IS_STATIC_EXPORT) return;
    try {
      const res = await fetch('/api/cms', { cache: 'no-store' });
      if (res.ok) {
        const fresh = (await res.json()) as CmsPublicData;
        setCmsData(fresh);
      }
    } catch {
      // Ignore network hiccup when offline
    }
  }, []);

  useEffect(() => {
    if (initialCms) {
      setCmsData(initialCms);
    }
  }, [initialCms]);

  // Listen for cross-tab CMS updates via BroadcastChannel when edits happen in /admin
  useEffect(() => {
    if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel('tnx-cms-sync');
    const onMessage = () => {
      void refreshCms();
    };
    ch.addEventListener('message', onMessage);
    return () => {
      ch.removeEventListener('message', onMessage);
      ch.close();
    };
  }, [refreshCms]);

  const config = useMemo(
    () => cmsData.sitePresets[presetKey] ?? SITE_PRESETS[presetKey],
    [cmsData.sitePresets, presetKey]
  );

  // Detect preset query parameter (?preset=tnxproduction) client-side when previewing TNX preset
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const paramPreset = params.get('preset');
    if (paramPreset === 'tnxproduction' || paramPreset === 'handplayed') {
      setPresetKey(paramPreset);
    }
  }, []);

  // Track reduced-motion media preference
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handleChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Hydrate persisted dark/light preference without SSR mismatch
  useEffect(() => {
    const cookiePref = readCookieTheme();
    if (cookiePref !== null) {
      setDarkMode(cookiePref);
      return;
    }
    try {
      const stored = window.localStorage.getItem(THEME_COOKIE_NAME);
      if (stored === 'dark') setDarkMode(true);
    } catch {
      // Ignore storage restriction
    }
  }, []);

  // Apply dark-mode class onto #content container
  useEffect(() => {
    const contentEl = document.getElementById('content');
    if (!contentEl) return;
    if (darkMode && !isHomeRoute) {
      contentEl.classList.add('dark-mode');
    } else if (darkMode && isHomeRoute) {
      // Home retains dark video ground even if dark mode cookie is active; keep token class available
      contentEl.classList.add('dark-mode');
    } else {
      contentEl.classList.remove('dark-mode');
    }
  }, [darkMode, isHomeRoute]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      writeCookieTheme(next);
      return next;
    });
  }, []);

  // Initial first-paint transition completion (900ms matching live site introDurationMS)
  useEffect(() => {
    const duration = prefersReducedMotion ? 50 : MOTION_TIMINGS.pageTransition.introDurationMs;
    introTimerRef.current = window.setTimeout(() => {
      setTransitionPhase('idle');
    }, duration);

    return () => {
      if (introTimerRef.current !== null) {
        window.clearTimeout(introTimerRef.current);
      }
    };
  }, [prefersReducedMotion]);

  // Setup Lenis smooth scrolling synchronized with GSAP ticker + ScrollTrigger (native scrolling on /admin)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (prefersReducedMotion || isAdminRoute) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: MOTION_TIMINGS.lenisScroll.durationSec,
      easing: MOTION_TIMINGS.lenisScroll.easing,
      smoothWheel: MOTION_TIMINGS.lenisScroll.smoothWheel,
      wheelMultiplier: MOTION_TIMINGS.lenisScroll.wheelMultiplier,
      touchMultiplier: MOTION_TIMINGS.lenisScroll.touchMultiplier,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      if (lenisRef.current === lenis) {
        lenisRef.current = null;
      }
    };
  }, [prefersReducedMotion, isAdminRoute]);

  // Lock/unlock scroll when fullscreen menu or video modal is open
  useEffect(() => {
    const shouldLock = menuOpen || activeVideoModal !== null;
    if (shouldLock) {
      lenisRef.current?.stop();
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      if (!isHomeRoute) {
        lenisRef.current?.start();
      } else {
        // Home uses locked viewport hero; allow wheel events on hero canvas without scrolling document
        lenisRef.current?.stop();
      }
    }
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [menuOpen, activeVideoModal, isHomeRoute]);

  // Reset overlays, scroll position, and complete entering curtain when route changes (including back/forward)
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      setMenuOpen(false);
      setActiveVideoModal(null);
      setCursorMode('default');
      window.scrollTo(0, 0);
      lenisRef.current?.scrollTo(0, { immediate: true });

      setTransitionPhase((current) => {
        if (current === 'exiting' || current === 'entering') {
          if (introTimerRef.current !== null) window.clearTimeout(introTimerRef.current);
          introTimerRef.current = window.setTimeout(
            () => setTransitionPhase('idle'),
            prefersReducedMotion ? 50 : MOTION_TIMINGS.pageTransition.introDurationMs
          );
          return 'entering';
        }
        return 'idle';
      });

      // Refresh ScrollTrigger measurements on route change once fonts settle
      window.requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }, [pathname, prefersReducedMotion]);

  // Global Escape handler for menu when modal isn't open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen && !activeVideoModal) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, activeVideoModal]);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const openVideoModal = useCallback((payload: VideoModalPayload) => {
    if (typeof document !== 'undefined') {
      lastFocusedBeforeModalRef.current = document.activeElement as HTMLElement | null;
    }
    setActiveVideoModal(payload);
    setCursorMode('default');
  }, []);

  const closeVideoModal = useCallback(() => {
    setActiveVideoModal(null);
    window.requestAnimationFrame(() => {
      lastFocusedBeforeModalRef.current?.focus();
      lastFocusedBeforeModalRef.current = null;
    });
  }, []);

  const scrollToTop = useCallback(
    (immediate = false) => {
      if (lenisRef.current && !prefersReducedMotion && !immediate) {
        lenisRef.current.scrollTo(0, { duration: 0.6 });
      } else {
        window.scrollTo({ top: 0, behavior: immediate || prefersReducedMotion ? 'auto' : 'smooth' });
      }
    },
    [prefersReducedMotion]
  );

  const navigateWithTransition = useCallback(
    (href: string) => {
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
        navTimerRef.current = null;
      }

      const normalizedTarget = href.split('#')[0] || '/';
      setMenuOpen(false);
      setActiveVideoModal(null);
      setCursorMode('default');

      if (normalizedTarget === pathname) {
        scrollToTop(false);
        setTransitionPhase('idle');
        return;
      }

      if (prefersReducedMotion || href.startsWith('/admin') || isAdminRoute) {
        router.push(href);
        return;
      }

      setTransitionPhase('exiting');
      navTimerRef.current = window.setTimeout(() => {
        navTimerRef.current = null;
        router.push(href);
      }, MOTION_TIMINGS.pageTransition.exitDurationMs);
    },
    [pathname, prefersReducedMotion, router, scrollToTop, isAdminRoute]
  );

  const crewMembers = cmsData.crewMembers[presetKey] ?? TNX_CREW_MEMBERS;
  const testimonials = cmsData.testimonials[presetKey] ?? TNX_TESTIMONIALS;

  const value = useMemo<SiteContextValue>(
    () => ({
      config,
      cmsData,
      refreshCms,
      projects: cmsData.projects,
      servicePhases: cmsData.servicePhases,
      crewMembers,
      testimonials,
      awards: cmsData.awards,
      articles: cmsData.articles,
      setPresetKey,
      darkMode,
      toggleDarkMode,
      cursorMode,
      setCursorMode,
      menuOpen,
      setMenuOpen,
      toggleMenu,
      activeVideoModal,
      openVideoModal,
      closeVideoModal,
      transitionPhase,
      navigateWithTransition,
      scrollToTop,
      prefersReducedMotion,
      isHomeRoute,
      isAdminRoute,
    }),
    [
      config,
      cmsData,
      refreshCms,
      crewMembers,
      testimonials,
      darkMode,
      toggleDarkMode,
      cursorMode,
      menuOpen,
      toggleMenu,
      activeVideoModal,
      openVideoModal,
      closeVideoModal,
      transitionPhase,
      navigateWithTransition,
      scrollToTop,
      prefersReducedMotion,
      isHomeRoute,
      isAdminRoute,
    ]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}
