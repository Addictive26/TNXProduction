'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MOTION_TIMINGS } from '@/animations/timings';
import { useSite } from '@/components/providers/SiteProvider';
import { getProjectBySlug } from '@/data/projects';
import { routeHref } from '@/lib/assetPath';
import styles from './menu.module.scss';

const HANDPLAYED_NAV_LINKS = [
  { label: 'Work', href: '/work' },
  { label: 'Services', href: '/our-services' },
  { label: 'About', href: '/about' },
  { label: 'Blog', href: '/blog-page' },
];

const TNX_NAV_LINKS = [
  { label: 'Work', href: '/work' },
  { label: 'Services', href: '/our-services' },
  { label: 'About', href: '/about' },
];

/**
 * Fullscreen editorial menu overlay supporting both:
 * - TNX Horizontal Triptych (`Work | Services | About`) matching tnxproduction.pdf pp. 03-04 (Light/Dark)
 * - Handplayed asymmetric editorial split (`Work / Services / About / Blog /` + Featured Case)
 */
export function FullscreenMenu() {
  const { config, projects, menuOpen, setMenuOpen, navigateWithTransition, prefersReducedMotion } = useSite();
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const linksRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const isTriptych = config.menuLayout === 'horizontal-triptych';
  const navLinks = isTriptych ? TNX_NAV_LINKS : HANDPLAYED_NAV_LINKS;
  const socialLinks = config.menuSocials ?? config.socials;
  const featuredProject = getProjectBySlug(config.featuredProjectSlug, projects);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    if (!menuOpen) {
      setHoveredIdx(null);
      return;
    }

    const targets = linksRef.current.filter((el): el is HTMLAnchorElement => el !== null);
    gsap.killTweensOf(targets);

    if (prefersReducedMotion) {
      gsap.set(targets, { yPercent: 0, autoAlpha: 1 });
      return;
    }

    gsap.fromTo(
      targets,
      { yPercent: isTriptych ? 45 : 140, autoAlpha: 0 },
      {
        yPercent: 0,
        autoAlpha: 1,
        duration: MOTION_TIMINGS.fullscreenMenu.linkRevealDurationSec,
        ease: MOTION_TIMINGS.fullscreenMenu.linkEase,
        stagger: MOTION_TIMINGS.fullscreenMenu.linkStaggerSec,
        delay: MOTION_TIMINGS.fullscreenMenu.linkRevealStartDelayMs / 1000,
      }
    );

    const raf = window.requestAnimationFrame(() => {
      targets[0]?.focus();
    });

    return () => {
      window.cancelAnimationFrame(raf);
      gsap.killTweensOf(targets);
    };
  }, [menuOpen, prefersReducedMotion, isTriptych]);

  if (!menuOpen) return null;

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      setMenuOpen(false);
      navigateWithTransition(href);
    }
  };

  if (isTriptych) {
    return (
      <div
        id="fullscreen-menu"
        ref={overlayRef}
        className={`${styles.menuOverlay} ${styles.triptychOverlay}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        data-testid="fullscreen-menu"
      >
        <div className={styles.triptychContainer}>
          <nav className={styles.triptychNav} aria-label="Main navigation">
            <ul className={styles.triptychList}>
              {navLinks.map((item, idx) => {
                const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;
                return (
                  <React.Fragment key={item.href}>
                    {idx > 0 ? <li className={styles.triptychDivider} aria-hidden="true" /> : null}
                    <li className={styles.triptychItem}>
                      <a
                        ref={(el) => {
                          linksRef.current[idx] = el;
                        }}
                        href={routeHref(item.href)}
                        className={`${styles.triptychLink} ${isDimmed ? styles.isDimmed : ''}`}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        onClick={(e) => handleNavClick(e, item.href)}
                      >
                        {item.label}
                      </a>
                    </li>
                  </React.Fragment>
                );
              })}
            </ul>
          </nav>

          <div className={styles.triptychFooter}>
            <div className={styles.contactGroup}>
              <a href={`tel:${config.phone.replace(/\s+/g, '')}`} className={styles.contactLink}>
                {config.phone}
              </a>
              <a href={`mailto:${config.email}`} className={styles.contactLink}>
                {config.email}
              </a>
              <span className={styles.cityLine}>{config.addresses[0] ?? 'Mumbai, India'}</span>
            </div>

            <div className={`${styles.socialGroup} ${styles.triptychSocials}`}>
              {socialLinks.map((soc) => (
                <a
                  key={soc.label}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.contactLink}
                >
                  {soc.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      id="fullscreen-menu"
      ref={overlayRef}
      className={styles.menuOverlay}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      data-testid="fullscreen-menu"
    >
      <div className={styles.menuContainer}>
        {/* Left column anchored bottom-left on desktop */}
        <nav className={styles.primaryCol} aria-label="Main navigation">
          <ul className={styles.linkList}>
            {navLinks.map((item, idx) => {
              const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;
              return (
                <li key={item.href} className={styles.linkItem}>
                  <a
                    ref={(el) => {
                      linksRef.current[idx] = el;
                    }}
                    href={routeHref(item.href)}
                    className={`${styles.menuLink} ${isDimmed ? styles.isDimmed : ''}`}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={(e) => handleNavClick(e, item.href)}
                  >
                    <span>{item.label}</span>
                    <span className={styles.slash} aria-hidden="true">
                      {' /'}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right column: top-right Featured card + bottom-right contact & socials */}
        <div className={styles.rightCol}>
          {featuredProject ? (
            <div className={styles.featuredWrap}>
              <a
                href={routeHref(`/projects/${featuredProject.slug}`)}
                className={styles.featuredCard}
                data-cursor="explore"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey) {
                    e.preventDefault();
                    setMenuOpen(false);
                    navigateWithTransition(`/projects/${featuredProject.slug}`);
                  }
                }}
              >
                <img
                  src={featuredProject.posterUrl}
                  alt={`${featuredProject.title} featured still`}
                  className={styles.featuredImage}
                />
                <div className={styles.featuredScrim} aria-hidden="true" />
                <span className={styles.featuredCardTitle}>{featuredProject.title}</span>
              </a>
              <span className={styles.featuredCaption}>↑ Featured project</span>
            </div>
          ) : null}

          <div className={styles.contactFooter}>
            <div className={styles.contactGroup}>
              <a href={`tel:${config.phone.replace(/\s+/g, '')}`} className={styles.contactLink}>
                {config.phone}
              </a>
              <a href={`mailto:${config.email}`} className={styles.contactLink}>
                {config.email}
              </a>
              <span className={styles.cityLine}>{config.addresses[0]?.split(',').slice(-2).join(',').trim() || 'Sofia, Bulgaria'}</span>
              <a
                href={routeHref('/get-an-offer')}
                className={`${styles.contactLink} ${styles.offerInlineLink}`}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey) {
                    e.preventDefault();
                    setMenuOpen(false);
                    navigateWithTransition('/get-an-offer');
                  }
                }}
              >
                Get an offer
              </a>
            </div>

            <div className={styles.socialGroup}>
              {config.socials.map((soc) => (
                <a
                  key={soc.label}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.contactLink}
                >
                  {soc.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
