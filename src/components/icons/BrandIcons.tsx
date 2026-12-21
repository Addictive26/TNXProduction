'use client';

import React from 'react';
import { assetUrl } from '@/lib/assetPath';

interface IconProps {
  className?: string;
}

/**
 * Exact geometric arrow-pair graphic matching Arrows.svg (70x24) for the drag cursor state.
 */
export function ArrowsDragIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="70"
      height="24"
      viewBox="0 0 70 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6.69419 13.5001L14.3308 21.1367L12.2094 23.258L0.951363 12L12.2094 0.742004L14.3307 2.86332L6.69395 10.5001L24 10.5001L24 13.5001L6.69419 13.5001Z"
        fill="currentColor"
      />
      <path
        d="M63.3058 10.4999L55.6692 2.86334L57.7906 0.742023L69.0486 12L57.7906 23.258L55.6693 21.1367L63.306 13.4999L46 13.4999L46 10.4999L63.3058 10.4999Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Hairline 20x20 close icon matching Close-button.svg for fullscreen modals.
 */
export function CloseCrossIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path d="M19 1L1 19" stroke="currentColor" strokeWidth="1.4" />
      <path d="M1 1L19 19" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/**
 * Compact 13x13 close icon matching close.svg for toast/cookie dismiss buttons.
 */
export function SmallCloseIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="13"
      height="13"
      viewBox="0 0 13 13"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M11.5 1.5L1.5 11.5M1.5 1.5L11.5 11.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Directional 19x17 arrow icon matching ArrowRight-Light.svg for Services accordion and navigation pills.
 */
export function ArrowRightIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="19"
      height="17"
      viewBox="0 0 19 17"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M15.6892 7.74994L9.46956 1.53027L10.5302 0.469614L18.5606 8.5L10.5302 16.5303L9.46956 15.4696L15.6894 9.24994L1.5 9.24994V7.74994L15.6892 7.74994Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Curved wipe cap matching Transition-end.svg (2432x370) for route intro/exit curtains.
 */
export function TransitionCurveSvg({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 2432 370"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2432 0.786133C2327.15 123.192 1822.61 216 1216 216C609.39 216 104.846 123.192 0 0.786135V370H2432V0.786133Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Circular aperture / dial or variable ND filter glyph for the top-right theme switcher control.
 */
export function ThemeDialIcon({
  darkMode,
  useCustomTnxIcons,
  className,
}: IconProps & { darkMode: boolean; useCustomTnxIcons?: boolean }) {
  if (useCustomTnxIcons) {
    return (
      <img
        className={className}
        src={assetUrl(
          darkMode
            ? '/icons/tnx/white/nd-filter-icon-whiteasset-5.svg'
            : '/icons/tnx/black/nd-filter-icon-blackasset-9.svg'
        )}
        alt=""
        width={30}
        height={24}
        style={{
          transform: darkMode ? 'rotate(-90deg)' : 'rotate(0deg)',
          transition: 'transform 0.55s cubic-bezier(0.23, 1, 0.32, 1)',
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.65" />
      <path
        d="M12 5.5A6.5 6.5 0 0 1 12 18.5V5.5Z"
        fill="currentColor"
        fillOpacity={darkMode ? 0.92 : 0.85}
      />
    </svg>
  );
}

/**
 * Custom notched camera dial replacing the 'o' in "Explore our work" per tnxproduction.pdf.
 */
export function WorkHeaderDialIcon({
  darkMode,
  className,
}: IconProps & { darkMode: boolean }) {
  return (
    <img
      className={className}
      src={assetUrl(
        darkMode
          ? '/icons/tnx/white/o-dial-clean.svg'
          : '/icons/tnx/black/o-dial-clean.svg'
      )}
      alt=""
      aria-hidden="true"
    />
  );
}

/**
 * Video camera mode switcher glyph for TNX /work header.
 */
export function WorkVideoModeIcon({
  darkMode,
  className,
}: IconProps & { darkMode: boolean }) {
  return (
    <img
      className={className}
      src={assetUrl(
        darkMode
          ? '/icons/tnx/white/video-icon-whiteasset-3.svg'
          : '/icons/tnx/black/video-icon-blackasset-6.svg'
      )}
      alt=""
      width={24}
      height={17}
      aria-hidden="true"
    />
  );
}

/**
 * Photo camera mode switcher glyph for TNX /work header.
 */
export function WorkPhotoModeIcon({
  darkMode,
  className,
}: IconProps & { darkMode: boolean }) {
  return (
    <img
      className={className}
      src={assetUrl(
        darkMode
          ? '/icons/tnx/white/photo-icon-whiteasset-7.svg'
          : '/icons/tnx/black/photo-icon-blackasset-8.svg'
      )}
      alt=""
      width={20}
      height={17}
      aria-hidden="true"
    />
  );
}
