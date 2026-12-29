'use client';

import React, { useEffect, useRef, useState } from 'react';
import { RollingPillButton } from '@/components/buttons/RollingPillButton';
import { SiteFooter } from '@/components/footer/SiteFooter';
import { CloseCrossIcon } from '@/components/icons/BrandIcons';
import { SmartVideoBackdrop } from '@/components/media/SmartVideoBackdrop';
import { useSite } from '@/components/providers/SiteProvider';
import { AwardItem } from '@/types/site';
import styles from './about.module.scss';

/**
 * Editorial About showcase matching reference & tnxproduction.pdf pp. 17–22:
 * - Full-bleed rounded Showreel hero with CENTERED white serif H1 & View Showreel pill
 * - Selected clients 5x2 clean monochrome cells
 * - Center-aligned serif Testimonials strip without box enclosure + horizontal progress segments
 * - Sticky Crew heading ("The people / behind / tnxproduction") + 2-col staggered portrait cards
 * - In short statement + Awards strip (on handplayed preset or when configured)
 */
export function AboutShowcase() {
  const { config, crewMembers, testimonials, awards, openVideoModal, prefersReducedMotion } = useSite();
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [openBioId, setOpenBioId] = useState<string | null>(null);
  const [activeAward, setActiveAward] = useState<AwardItem | null>(null);
  const dragStartRef = useRef<number | null>(null);

  const isTnx = config.presetKey === 'tnxproduction';
  const crewList = crewMembers;
  const testimonialList = testimonials;
  const activeTestimonial =
    testimonialList[Math.min(testimonialIdx, Math.max(0, testimonialList.length - 1))] ??
    testimonialList[0];

  useEffect(() => {
    if (!activeAward) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveAward(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeAward]);

  const handleOpenShowreel = () => {
    openVideoModal({
      title: `${config.brandWordmark} Showreel`,
      category: 'SHOWREEL',
      vimeoId: config.showreelVimeoId,
      videoMp4: config.showreelVideoMp4,
      videoWebm: config.showreelVideoWebm,
      posterUrl: config.showreelPoster,
    });
  };

  return (
    <div className={styles.pageWrap}>
      <section className="container-large">
        {/* Centered H1 + View Showreel overlay inside calc(100vh - 88px) showreel frame */}
        <div className={styles.showreelBox} data-cursor="play">
          <SmartVideoBackdrop
            title={`${config.brandWordmark} Showreel`}
            videoMp4={config.showreelVideoMp4}
            videoWebm={config.showreelVideoWebm}
            vimeoId={config.showreelVimeoId}
            posterUrl={config.showreelPoster}
            className={styles.showreelVideo}
            autoPlay
            mountIframe
            reducedMotion={prefersReducedMotion}
          />
          <div className={styles.showreelScrim} aria-hidden="true" />
          <button
            type="button"
            className={styles.showreelHitBtn}
            aria-label="Play production showreel video"
            onClick={handleOpenShowreel}
          />
          <div className={styles.showreelOverlayCenter}>
            <h1 className="editorial-h1">{config.aboutHeroHeading}</h1>
            <div className={styles.showreelCta}>
              <RollingPillButton
                label="View Showreel"
                variant="glass-light"
                onClick={handleOpenShowreel}
              />
            </div>
          </div>
        </div>

        {/* Selected Clients 5x2 grid */}
        <section className={styles.clientsSection} aria-label="Selected clients">
          <span className={styles.eyebrow}>Selected clients</span>
          <div className={styles.clientsGrid}>
            {config.selectedClients.map((client) => (
              <div key={client} className={styles.clientCell}>
                <span>{client}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Centered Editorial Testimonials Carousel matching ref-about-mid-1440 */}
        <section
          className={styles.testimonialsSection}
          aria-label="Client testimonials"
          data-cursor="drag"
          onPointerDown={(e) => {
            dragStartRef.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (dragStartRef.current === null) return;
            const diff = e.clientX - dragStartRef.current;
            dragStartRef.current = null;
            if (Math.abs(diff) > 36) {
              setTestimonialIdx(
                (prev) => (prev + (diff < 0 ? 1 : -1) + testimonialList.length) % testimonialList.length
              );
            }
          }}
        >
          <span className={styles.quoteWatermark} aria-hidden="true">
            ”
          </span>
          <blockquote className={styles.quoteBlock}>
            <footer className={styles.quoteAuthor}>{activeTestimonial.author}</footer>
            <p className={styles.quoteText}>{activeTestimonial.quote}</p>
          </blockquote>
          <div className={styles.testimonialBars}>
            {testimonialList.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Read testimonial ${idx + 1}`}
                aria-current={idx === testimonialIdx ? 'true' : undefined}
                className={`${styles.barBtn} ${idx === testimonialIdx ? styles.barActive : ''}`}
                onClick={() => setTestimonialIdx(idx)}
              />
            ))}
          </div>
        </section>

        {/* Sticky Crew Section */}
        <section className={styles.crewSection} aria-label="Studio crew">
          <div className={styles.crewStickyCol}>
            {!isTnx ? <span className={styles.eyebrow}>The Crew</span> : null}
            <h2 className={styles.sectionHeading}>
              {isTnx ? (
                <>
                  The people
                  <br />
                  behind
                  <br />
                  tnxproduction
                </>
              ) : (
                config.aboutCrewHeading
              )}
            </h2>
          </div>

          <div className={`${styles.crewGrid} ${isTnx ? styles.crewGridStaggered : ''}`}>
            {crewList.map((member) => {
              const isOpen = openBioId === member.id;
              return (
                <article key={member.id} className={styles.crewCard}>
                  <button
                    type="button"
                    className={styles.crewTrigger}
                    aria-expanded={isOpen}
                    onClick={() => setOpenBioId(isOpen ? null : member.id)}
                  >
                    <div className={styles.portraitWrap}>
                      <img
                        src={member.portraitUrl}
                        alt={`${member.name} — ${member.role}`}
                        className={styles.portraitImg}
                        loading="lazy"
                      />
                    </div>
                    <div className={styles.crewMeta}>
                      <div>
                        <h3 className={styles.crewName}>{member.name}</h3>
                        <span className={styles.crewRole}>{member.role}</span>
                      </div>
                      <span className={styles.bioToggle}>{isOpen ? '−' : '+'}</span>
                    </div>
                  </button>

                  {isOpen ? (
                    <div className={styles.bioDrawer}>
                      <p className={styles.bioText}>{member.bio}</p>
                      {member.email ? (
                        <a href={`mailto:${member.email}`} className={styles.crewEmail}>
                          {member.email}
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>

        {/* In Short statement */}
        <section className={styles.inShortSection} aria-label="About summary">
          <span className={styles.eyebrow}>In short</span>
          <div className={styles.inShortGrid}>
            {config.aboutShortStatement.map((para, idx) => (
              <p key={idx} className={styles.inShortText}>
                {para}
              </p>
            ))}
          </div>
        </section>

        {/* Awards & Recognitions (shown when handplayed preset active) */}
        {!isTnx ? (
          <section className={styles.awardsSection} aria-label="Awards and recognitions">
            <div className={styles.awardsHeader}>
              <span className={styles.eyebrow}>Awards &amp; Recognitions</span>
              <span className={styles.dragHint}>Select any recognition for full credits</span>
            </div>

            <div className={styles.awardsStrip} data-cursor="drag">
              {awards.map((award) => (
                <button
                  key={award.id}
                  type="button"
                  className={styles.awardCard}
                  onClick={() => setActiveAward(award)}
                >
                  <span className={styles.awardYear}>{award.year}</span>
                  <strong className={styles.awardBadge}>{award.badgeText}</strong>
                  <span className={styles.awardName}>{award.title}</span>
                </button>
              ))}
            </div>
          </section>
        ) : null}
      </section>

      {activeAward ? (
        <div
          className={styles.awardModalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="award-modal-heading"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveAward(null);
          }}
        >
          <div className={styles.awardModalBox}>
            <div className={styles.awardModalHeader}>
              <span className={styles.eyebrow}>{activeAward.year}</span>
              <button
                type="button"
                aria-label="Close award details"
                className={styles.modalCloseBtn}
                onClick={() => setActiveAward(null)}
              >
                <CloseCrossIcon />
              </button>
            </div>
            <h3 id="award-modal-heading" className={styles.awardModalTitle}>
              {activeAward.title}
            </h3>
            <p className={styles.awardModalDesc}>{activeAward.description}</p>
          </div>
        </div>
      ) : null}

      <SiteFooter />
    </div>
  );
}
