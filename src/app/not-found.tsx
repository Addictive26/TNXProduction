'use client';

import React from 'react';
import { RollingPillButton } from '@/components/buttons/RollingPillButton';
import { SiteFooter } from '@/components/footer/SiteFooter';

export default function NotFound() {
  return (
    <div style={{ paddingTop: '140px' }}>
      <div className="container-large" style={{ minHeight: '55dvh', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '20px' }}>
        <span className="hero-category" style={{ color: 'var(--ink-muted)' }}>
          404 — NOT FOUND
        </span>
        <h1 className="editorial-h1">This frame is missing from the reel.</h1>
        <p className="p-body" style={{ maxWidth: '520px', color: 'var(--ink-secondary)' }}>
          The page you are looking for may have moved or been archived.
        </p>
        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
          <RollingPillButton label="Back to home" href="/home" variant="solid-accent" />
          <RollingPillButton label="Explore work" href="/work" variant="outline-theme" withDot />
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
