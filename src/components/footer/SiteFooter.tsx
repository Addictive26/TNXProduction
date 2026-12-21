'use client';

import React from 'react';
import { useSite } from '@/components/providers/SiteProvider';
import { routeHref } from '@/lib/assetPath';
import styles from './footer.module.scss';

/**
 * Editorial 3-panel vertical hairline footer matching handplayed's bottom section:
 * Left 50%: "Have an idea? Drop us a line." + Inquiries & offices
 * Right 25% + 25%: Pages + Social
 * Bottom split row: Partner wordmarks | Legal copyright + StanVision credit
 */
export function SiteFooter() {
  const { config, navigateWithTransition } = useSite();

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      navigateWithTransition(href);
    }
  };

  return (
    <footer className={styles.footer} data-testid="site-footer">
      <div className={styles.topGrid}>
        <div className={styles.leftCol}>
          <a
            href={routeHref('/get-an-offer')}
            className={`${styles.headlineLink} ${
              config.presetKey === 'tnxproduction' ? styles.headlineLinkBorderless : ''
            }`}
            onClick={(e) => handleLinkClick(e, '/get-an-offer')}
          >
            <h2 className={styles.headline}>{config.footerHeadline}</h2>
          </a>

          <div className={styles.inquiriesBlock}>
            <span className={styles.colHeading}>Inquiries</span>
            <a href={`tel:${config.phone.replace(/\s+/g, '')}`} className={styles.contactItem}>
              {config.phone}
            </a>
            <a href={`mailto:${config.email}`} className={styles.contactItem}>
              {config.email}
            </a>
            {config.addresses.map((addr) => (
              <span key={addr} className={styles.contactItem}>
                {addr}
              </span>
            ))}
          </div>
        </div>

        <div className={styles.midCol}>
          <span className={styles.colHeading}>Pages</span>
          <ul className={styles.linkList}>
            <li>
              <a href={routeHref('/work')} onClick={(e) => handleLinkClick(e, '/work')}>
                Work
              </a>
            </li>
            <li>
              <a href={routeHref('/our-services')} onClick={(e) => handleLinkClick(e, '/our-services')}>
                Services
              </a>
            </li>
            <li>
              <a href={routeHref('/about')} onClick={(e) => handleLinkClick(e, '/about')}>
                About
              </a>
            </li>
            {config.footerShowBlog ? (
              <>
                <li>
                  <a href={routeHref('/blog-page')} onClick={(e) => handleLinkClick(e, '/blog-page')}>
                    Blog
                  </a>
                </li>
                <li>
                  <a href={routeHref('/get-an-offer')} onClick={(e) => handleLinkClick(e, '/get-an-offer')}>
                    Get an offer
                  </a>
                </li>
              </>
            ) : null}
          </ul>
        </div>

        <div className={styles.rightCol}>
          <span className={styles.colHeading}>Social</span>
          <ul className={styles.linkList}>
            {config.socials.map((soc) => (
              <li key={soc.label}>
                <a href={soc.href} target="_blank" rel="noopener noreferrer">
                  {soc.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div className={styles.bottomLeft}>
          {config.partners.map((partner, idx) => (
            <span key={partner.name} className={styles.partnerItem}>
              {partner.logoUrl ? (
                <img
                  src={partner.logoUrl}
                  alt=""
                  width={34}
                  height={34}
                  className={
                    partner.shape === 'circle' ? styles.partnerLogoCircle : styles.partnerLogoSquare
                  }
                  aria-hidden="true"
                />
              ) : null}
              <span
                className={
                  partner.logoUrl || idx === 0 ? styles.partnerStrong : styles.partnerLabel
                }
              >
                {partner.name}
              </span>
            </span>
          ))}
        </div>

        <div
          className={`${styles.bottomRight} ${
            config.footerShowCopyright ? '' : styles.bottomRightSingle
          }`}
        >
          {config.footerShowCopyright ? (
            <span className={styles.legalText}>{config.footerCopyright}</span>
          ) : null}
          <a
            href={config.footerCreditUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.creditLink}
          >
            {config.footerCreditLabel}
          </a>
        </div>
      </div>
    </footer>
  );
}
