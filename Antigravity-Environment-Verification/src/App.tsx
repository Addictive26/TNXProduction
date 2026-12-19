import { FormEvent, Suspense, lazy, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextPlugin } from 'gsap/TextPlugin';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

const WebGLStage = lazy(() => import('./components/WebGLStage').then((m) => ({ default: m.WebGLStage })));

gsap.registerPlugin(ScrollTrigger, TextPlugin, useGSAP);

export function App() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroTlRef = useRef<gsap.core.Timeline | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const modalTriggerRef = useRef<HTMLButtonElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [heroReversed, setHeroReversed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [webglActive, setWebglActive] = useState(true);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [nameVal, setNameVal] = useState('');
  const [emailVal, setEmailVal] = useState('');
  const [formMsg, setFormMsg] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const lenis = new Lenis({ lerp: 0.12, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion]);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const cursor = cursorRef.current;
    if (!fine || reducedMotion || !cursor) return;
    const move = (e: PointerEvent) => {
      cursor.style.transform = `translate3d(${e.clientX - 9}px, ${e.clientY - 9}px, 0)`;
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [reducedMotion]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          isDesktop: '(min-width: 768px)',
          isMobile: '(max-width: 767px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { reduceMotion: rm, isDesktop } = context.conditions ?? {};
          const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
          heroTlRef.current = tl;

          if (rm) {
            gsap.set(['.hero-title', '.hero-lead', '.hero-actions'], { opacity: 1, y: 0 });
            gsap.set('.status-pill', { text: 'Environment ready (reduced motion active)' });
          } else {
            tl.from('.hero-title', { y: isDesktop ? 28 : 16, opacity: 0.05, duration: 0.55 })
              .from('.hero-lead', { y: 18, opacity: 0.05, duration: 0.45 }, '-=0.3')
              .from('.hero-actions', { y: 14, opacity: 0.05, duration: 0.4 }, '-=0.25')
              .to('.status-pill', { duration: 0.6, text: 'GSAP + ScrollTrigger + WebGL Verified', ease: 'none' }, '-=0.2');

            gsap.from('.feature-card', {
              y: 20,
              duration: 0.45,
              stagger: 0.08,
              scrollTrigger: {
                trigger: '#capabilities',
                start: 'top 85%',
                toggleActions: 'play none none reverse',
              },
            });
          }
        }
      );

      return () => {
        heroTlRef.current = null;
        mm.revert();
      };
    },
    { scope: rootRef }
  );

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || reducedMotion || document.hidden) {
          vid.pause();
          setVideoPlaying(false);
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(vid);
    return () => obs.disconnect();
  }, [reducedMotion]);

  useEffect(() => {
    if (!modalOpen) return;
    const dialog = modalRef.current;
    const focusables = dialog?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusables?.[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        modalTriggerRef.current?.focus();
      } else if (e.key === 'Tab' && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const toggleHeroReverse = () => {
    const tl = heroTlRef.current;
    if (!tl) return;
    if (heroReversed) {
      tl.play();
      setHeroReversed(false);
    } else {
      tl.reverse();
      setHeroReversed(true);
    }
  };

  const toggleVideoPlay = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      await vid.play().catch(() => {});
      setVideoPlaying(!vid.paused);
    } else {
      vid.pause();
      setVideoPlaying(false);
    }
  };

  const toggleVideoMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setVideoMuted(vid.muted);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormMsg('');
    if (!nameVal.trim() || !emailVal.includes('@')) {
      setFormError('Enter your name and a valid email address.');
      return;
    }
    setFormMsg(`Verification contact saved for ${nameVal.trim()}.`);
  };

  return (
    <div ref={rootRef}>
      <div ref={cursorRef} className="custom-cursor" aria-hidden="true" />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="container nav-bar">
          <a href="#top" className="brand">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="#38bdf8" strokeWidth="2.2" />
              <path d="M8 14L12 8L16 14H8Z" fill="#38bdf8" />
            </svg>
            <span>Antigravity Studio</span>
          </a>

          <nav aria-label="Primary navigation">
            <ul className="nav-links">
              <li><a href="#capabilities">Capabilities</a></li>
              <li><a href="#media">Media</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </nav>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div id="mobile-menu" className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
          <button type="button" className="btn btn-secondary" onClick={() => setMenuOpen(false)}>
            Close menu
          </button>
          <a href="#capabilities" onClick={() => setMenuOpen(false)}>Capabilities</a>
          <a href="#media" onClick={() => setMenuOpen(false)}>Media</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </div>
      )}

      <main id="main-content" className="container">
        <section id="top" className="hero">
          <div>
            <h1 className="hero-title">Creative Frontend &amp; WebGL Verification Lab</h1>
            <p className="hero-lead">
              Isolated test harness exercising GSAP timelines, ScrollTrigger, Lenis inertia, custom
              GLSL shaders, responsive media, and WCAG 2.2 accessibility controls.
            </p>
            <div className="hero-actions">
              <button
                ref={modalTriggerRef}
                type="button"
                className="btn btn-primary"
                data-testid="open-modal-btn"
                onClick={() => setModalOpen(true)}
              >
                Open Inspection Modal
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                data-testid="reverse-hero-btn"
                onClick={toggleHeroReverse}
              >
                {heroReversed ? 'Replay Hero Entrance' : 'Reverse Hero Entrance'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                data-testid="toggle-webgl-btn"
                onClick={() => setWebglActive((v) => !v)}
              >
                {webglActive ? 'Dispose WebGL' : 'Mount WebGL'}
              </button>
            </div>
            <div className="status-pill" data-testid="hero-status">
              Initializing GSAP pipeline...
            </div>
          </div>

          <Suspense fallback={<div className="webgl-card"><div className="webgl-stage"><div className="webgl-fallback">Loading 3D WebGL stage…</div></div></div>}>
            <WebGLStage active={webglActive} reducedMotion={reducedMotion} />
          </Suspense>
        </section>

        <section id="capabilities" className="section">
          <h2 className="section-title">ScrollTrigger &amp; Motion Cards</h2>
          <div className="card-grid">
            <article className="panel-card feature-card">
              <h3>GSAP Choreography</h3>
              <p>Timelines, ScrollTrigger scrubbing, TextPlugin updates, and matchMedia cleanup.</p>
            </article>
            <article className="panel-card feature-card">
              <h3>Three.js &amp; GLSL</h3>
              <p>Rotating TorusKnot PBR geometry paired with a custom pointer-reactive shader plane.</p>
            </article>
            <article className="panel-card feature-card">
              <h3>Accessibility &amp; Contrast</h3>
              <p>WCAG 2.2 AA focus indicators, 44px touch targets, semantic landmarks, and escape routes.</p>
            </article>
          </div>
        </section>

        <section id="media" className="section">
          <h2 className="section-title">Responsive Media &amp; Video Optimization</h2>
          <div className="media-grid">
            <div className="panel-card">
              <h3>Responsive Picture</h3>
              <picture>
                <source media="(max-width: 600px)" srcSet="/media/hero-400.webp" />
                <source media="(max-width: 1024px)" srcSet="/media/hero-800.webp" />
                <img
                  src="/media/hero-1200.webp"
                  srcSet="/media/hero-400.webp 400w, /media/hero-800.webp 800w, /media/hero-1200.webp 1200w"
                  sizes="(max-width: 600px) 100vw, 50vw"
                  width={1200}
                  height={675}
                  loading="lazy"
                  alt="Synthetic calibration gradient showing color fidelity across responsive breakpoints"
                  className="responsive-frame"
                />
              </picture>
            </div>

            <div className="panel-card">
              <h3>Optimized Local Video</h3>
              <video
                ref={videoRef}
                className="responsive-frame"
                poster="/media/hero-poster.jpg"
                muted
                loop
                playsInline
                preload="metadata"
                width={1280}
                height={720}
                aria-label="Optimized verification calibration video"
              >
                <source src="/media/hero-opt.webm" type="video/webm" />
                <source src="/media/hero-opt.mp4" type="video/mp4" />
                <track kind="captions" src="/media/hero-captions.vtt" srcLang="en" label="English" default />
              </video>
              <div className="video-controls">
                <button type="button" className="btn btn-secondary" data-testid="video-play-btn" onClick={toggleVideoPlay}>
                  {videoPlaying ? 'Pause Video' : 'Play Video'}
                </button>
                <button type="button" className="btn btn-secondary" data-testid="video-mute-btn" onClick={toggleVideoMute}>
                  {videoMuted ? 'Unmute Video' : 'Mute Video'}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="section">
          <h2 className="section-title">Accessible Form Verification</h2>
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="contact-name">Full Name</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                value={nameVal}
                onChange={(e) => setNameVal(e.target.value)}
                aria-invalid={Boolean(formError && !nameVal.trim())}
              />
            </div>
            <div className="form-field">
              <label htmlFor="contact-email">Work Email</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={emailVal}
                onChange={(e) => setEmailVal(e.target.value)}
                aria-invalid={Boolean(formError && !emailVal.includes('@'))}
              />
            </div>
            {formError && (
              <div role="alert" className="field-error" data-testid="form-error">
                {formError}
              </div>
            )}
            {formMsg && (
              <div role="status" aria-live="polite" data-testid="form-success">
                {formMsg}
              </div>
            )}
            <div>
              <button type="submit" className="btn btn-primary" data-testid="submit-form-btn">
                Save Verification Contact
              </button>
            </div>
          </form>
        </section>
      </main>

      {modalOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setModalOpen(false);
              modalTriggerRef.current?.focus();
            }
          }}
        >
          <div
            ref={modalRef}
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-heading"
            data-testid="inspection-modal"
          >
            <h2 id="modal-heading">Environment Diagnostics Modal</h2>
            <p>Press Escape or click Close to dismiss and restore keyboard focus.</p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-primary"
                data-testid="close-modal-btn"
                onClick={() => {
                  setModalOpen(false);
                  modalTriggerRef.current?.focus();
                }}
              >
                Close Modal
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="site-footer">
        <div className="container">
          <p>Antigravity Environment Verification Harness — Isolated from production sites.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
