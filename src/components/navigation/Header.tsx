'use client';

import React from 'react';
import { ThemeDialIcon } from '@/components/icons/BrandIcons';
import { useSite } from '@/components/providers/SiteProvider';
import { routeHref } from '@/lib/assetPath';
import styles from './header.module.scss';

/**
 * Global sticky header bar reproducing handplayed's 64px top bar:
 * transparent over dark video on /home (no theme button visible),
 * themed surface on internal routes with rotating 44x44 dial on top-right,
 * asymmetric 2-line hamburger centered on desktop and right-aligned on mobile.
 */
export function Header() {
  const {
    config,
    darkMode,
    toggleDarkMode,
    menuOpen,
    toggleMenu,
    isHomeRoute,
    isAdminRoute,
    navigateWithTransition,
  } = useSite();

  if (isAdminRoute) return null;

  const headerClasses = [
    styles.nav,
    isHomeRoute ? styles.isHome : styles.isInternal,
    menuOpen ? styles.isMenuOpen : '',
  ]
    .filter(Boolean)
    .join(' ');

  const hideThemeBtn = isHomeRoute || menuOpen;

  return (
    <header className={headerClasses} data-testid="site-header">
      <div className={styles.inner}>
        <a
          href={routeHref('/home')}
          className={styles.logoLink}
          aria-label={`${config.brandWordmark} Home`}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey) {
              e.preventDefault();
              navigateWithTransition('/home');
            }
          }}
        >
          <span className={styles.wordmark}>{config.brandWordmark}</span>
        </a>

        <button
          type="button"
          className={styles.menuButton}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="fullscreen-menu"
          data-testid="menu-toggle"
          onClick={toggleMenu}
        >
          <span className={styles.hamburgerWrap} aria-hidden="true">
            <span className={`${styles.line} ${styles.lineTop}`} />
            <span className={`${styles.line} ${styles.lineBottom}`} />
          </span>
        </button>

        <div className={styles.rightActions}>
          <button
            type="button"
            className={`${styles.themeButton} ${config.useCustomTnxIcons ? styles.themeButtonBare : ''} ${hideThemeBtn ? styles.themeHidden : ''}`}
            aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-pressed={darkMode}
            data-testid="theme-toggle"
            tabIndex={hideThemeBtn ? -1 : 0}
            onClick={toggleDarkMode}
          >
            <span className={styles.dialInner}>
              <ThemeDialIcon darkMode={darkMode} useCustomTnxIcons={config.useCustomTnxIcons} />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
