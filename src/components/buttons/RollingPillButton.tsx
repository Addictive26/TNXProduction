'use client';

import React from 'react';
import { useSite } from '@/components/providers/SiteProvider';
import { routeHref } from '@/lib/assetPath';
import styles from './rolling-pill.module.scss';

interface RollingPillButtonProps {
  label: string;
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  variant?: 'glass-light' | 'outline-theme' | 'solid-accent' | 'outline-nav';
  withDot?: boolean;
  className?: string;
  ariaLabel?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

/**
 * Dual-line rolling text pill CTA reproducing handplayed's `.button__outer-wrap` micro-interaction.
 */
export function RollingPillButton({
  label,
  href,
  onClick,
  variant = 'outline-theme',
  withDot = false,
  className = '',
  ariaLabel,
  type = 'button',
  disabled = false,
}: RollingPillButtonProps) {
  const { navigateWithTransition } = useSite();

  const variantClass =
    variant === 'glass-light'
      ? styles.glassLight
      : variant === 'solid-accent'
        ? styles.solidAccent
        : variant === 'outline-nav'
          ? styles.outlineNav
          : styles.outlineTheme;

  const content = (
    <span className={styles.innerContent}>
      <span className={styles.textSlot} aria-hidden="true">
        <span className={styles.textPrimary}>{label}</span>
        <span className={styles.textClone}>{label}</span>
      </span>
      <span className="sr-only">{label}</span>
      {withDot ? <span className={styles.dot} aria-hidden="true" /> : null}
    </span>
  );

  if (href) {
    const isExternal = href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:');
    return (
      <a
        href={isExternal ? href : routeHref(href)}
        target={isExternal && href.startsWith('http') ? '_blank' : undefined}
        rel={isExternal && href.startsWith('http') ? 'noopener noreferrer' : undefined}
        aria-label={ariaLabel || label}
        className={`${styles.pill} ${variantClass} ${className}`}
        onClick={(e) => {
          onClick?.(e);
          if (!isExternal && !e.defaultPrevented && !e.metaKey && !e.ctrlKey) {
            e.preventDefault();
            navigateWithTransition(href);
          }
        }}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel || label}
      className={`${styles.pill} ${variantClass} ${className}`}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
