'use client';

import React, { useEffect, useState } from 'react';
import { SmallCloseIcon } from '@/components/icons/BrandIcons';
import { useSite } from '@/components/providers/SiteProvider';

const COOKIE_STORAGE_KEY = 'hp_cookie_notice_dismissed';

/**
 * Floating bottom centered pill notice matching the live site's 41px `#e4e4e4` cookie banner.
 */
export function CookieBanner() {
  const { isAdminRoute } = useSite();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const dismissed = window.localStorage.getItem(COOKIE_STORAGE_KEY);
      if (!dismissed) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible || isAdminRoute) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(COOKIE_STORAGE_KEY, '1');
    } catch {
      // Ignore sandbox storage errors
    }
  };

  return (
    <aside className="cookie-banner" role="region" aria-label="Cookie notice" data-testid="cookie-banner">
      <span>This site uses minimal session cookies.</span>
      <button
        type="button"
        className="cookie-close-btn"
        aria-label="Dismiss cookie notice"
        onClick={dismiss}
      >
        <SmallCloseIcon />
      </button>
    </aside>
  );
}
