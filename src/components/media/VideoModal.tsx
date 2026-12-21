'use client';

import React, { useEffect, useRef, useState } from 'react';
import { RollingPillButton } from '@/components/buttons/RollingPillButton';
import { CloseCrossIcon } from '@/components/icons/BrandIcons';
import { useSite } from '@/components/providers/SiteProvider';
import { assetUrl } from '@/lib/assetPath';
import styles from './video-modal.module.scss';

/**
 * Fullscreen video lightbox modal mounted at the root layout level (outside slide transforms)
 * with keyboard focus trap, Escape dismissal, local HD playback + accessible captions, and optional Learn more CTA.
 */
export function VideoModal() {
  const { activeVideoModal, closeVideoModal, navigateWithTransition } = useSite();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!activeVideoModal) return;
    setHasError(false);

    // Focus close button safely on mount
    const raf = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
      videoRef.current?.play().catch(() => {
        // Browsers may allow muted play or user-initiated controls; ignore policy warning safely
      });
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeVideoModal();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), video, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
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

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeVideoModal, closeVideoModal]);

  if (!activeVideoModal) return null;

  return (
    <div
      ref={dialogRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      data-testid="video-modal"
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          closeVideoModal();
        }
      }}
    >
      <div className={styles.topBar}>
        <div className={styles.titleBlock}>
          <h2 id="video-modal-title" className={styles.title}>
            {activeVideoModal.title}
            {activeVideoModal.subtitle ? ` — ${activeVideoModal.subtitle}` : ''}
          </h2>
          {activeVideoModal.category ? (
            <span className={styles.category}>{activeVideoModal.category}</span>
          ) : null}
        </div>
        <button
          ref={closeBtnRef}
          type="button"
          className={styles.closeBtn}
          aria-label="Close video player"
          data-testid="video-modal-close"
          onClick={closeVideoModal}
        >
          <CloseCrossIcon />
        </button>
      </div>

      <div className={styles.playerWrap}>
        {hasError || (!activeVideoModal.videoMp4 && !activeVideoModal.videoWebm) ? (
          <div className={styles.fallbackCard}>
            <img
              src={assetUrl(activeVideoModal.posterUrl)}
              alt={activeVideoModal.title}
              className={styles.posterFallback}
            />
            {hasError ? <p className={styles.fallbackMsg}>Video preview temporarily unavailable.</p> : null}
          </div>
        ) : (
          <video
            key={`${activeVideoModal.videoMp4}|${activeVideoModal.videoWebm}|${activeVideoModal.posterUrl}`}
            ref={videoRef}
            className={styles.videoElement}
            poster={assetUrl(activeVideoModal.posterUrl)}
            controls
            autoPlay
            playsInline
            preload="metadata"
            onError={() => setHasError(true)}
          >
            {activeVideoModal.videoWebm ? (
              <source src={assetUrl(activeVideoModal.videoWebm)} type="video/webm" />
            ) : null}
            {activeVideoModal.videoMp4 ? (
              <source src={assetUrl(activeVideoModal.videoMp4)} type="video/mp4" />
            ) : null}
            <track
              kind="captions"
              src={assetUrl('/videos/ambient-captions.vtt')}
              srcLang="en"
              label="English"
              default
            />
          </video>
        )}
      </div>

      {activeVideoModal.learnMoreHref ? (
        <div className={styles.bottomCta}>
          <RollingPillButton
            label="Learn more"
            variant="glass-light"
            withDot
            onClick={() => {
              const target = activeVideoModal.learnMoreHref!;
              closeVideoModal();
              navigateWithTransition(target);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
