'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SiteFooter } from '@/components/footer/SiteFooter';
import { ArrowRightIcon } from '@/components/icons/BrandIcons';
import { useSite } from '@/components/providers/SiteProvider';
import { DEFAULT_SERVICE_IMAGE } from '@/data/services';
import styles from './services.module.scss';

/**
 * Services showcase supporting:
 * - TNX cascading Manila-folder tabs (`Creative`, `Pre-production`, `Production`, `Post-production`)
 *   matching tnxproduction.pdf pp. 09–16 (Light & Dark modes)
 * - Handplayed 50/50 split list + slider
 * Plus native mobile accordion below 992px.
 */
export function ServicesShowcase() {
  const { config, servicePhases, prefersReducedMotion } = useSite();
  const isFolderMode = config.servicesTabMode === 'folder-tabs';
  const [selectedId, setSelectedId] = useState<string | null>(
    isFolderMode ? (servicePhases[0]?.id ?? null) : null
  );
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Default to first folder tab active in folder mode
  useEffect(() => {
    if (isFolderMode && !selectedId && servicePhases[0]) {
      setSelectedId(servicePhases[0].id);
    }
  }, [isFolderMode, selectedId, servicePhases]);

  const activeIndex = Math.max(
    0,
    servicePhases.findIndex((p) => p.id === (selectedId ?? servicePhases[0]?.id))
  );

  // Subtle entrance reveal inside newly foregrounded folder
  useEffect(() => {
    if (!isFolderMode || prefersReducedMotion) return;
    const target = contentRefs.current[activeIndex];
    if (!target) return;
    gsap.fromTo(
      target,
      { autoAlpha: 0.4, y: 10 },
      { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out' }
    );
  }, [activeIndex, isFolderMode, prefersReducedMotion]);

  const selectedPhase = servicePhases.find((phase) => phase.id === selectedId) ?? null;

  const getItems = (phase: (typeof servicePhases)[number]) =>
    isFolderMode && phase.tnxItems ? phase.tnxItems : phase.items;

  const getImage = (phase: (typeof servicePhases)[number]) =>
    isFolderMode && phase.tnxImageUrl ? phase.tnxImageUrl : phase.imageUrl;

  const handleFolderKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (servicePhases.length === 0) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = servicePhases[(idx + 1) % servicePhases.length];
      setSelectedId(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = servicePhases[(idx - 1 + servicePhases.length) % servicePhases.length];
      setSelectedId(prev.id);
    }
  };

  return (
    <div className={styles.pageWrap}>
      <div className="container-large">
        {isFolderMode ? (
          <section className={styles.folderShowcase} aria-label="Services overview">
            <div className={styles.folderCanvas}>
              <header className={styles.folderHeader}>
                <h1 className="editorial-h1">{config.servicesHeading}</h1>
                <p className={styles.folderIntro}>{config.servicesDescription}</p>
              </header>

              {/* Desktop cascading folder tabs (matching tnxproduction.pdf pp. 09-16) */}
              <div className={styles.folderDeck} data-testid="service-panel">
                <div
                  className={styles.folderTabStrip}
                  role="tablist"
                  aria-label="Service phases"
                >
                  {servicePhases.map((phase, idx) => {
                    const isActive = idx === activeIndex;
                    const zIndex = isActive ? 10 : idx < activeIndex ? idx + 1 : 4 - idx;
                    return (
                      <div
                        key={`tabwrap-${phase.id}`}
                        role="none"
                        className={`${styles.folderTabSlot} ${styles[`folderTone${idx}`]}`}
                        style={
                          {
                            zIndex,
                            '--folder-idx': idx,
                          } as React.CSSProperties
                        }
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-controls={`folder-panel-${phase.id}`}
                          id={`folder-tab-${phase.id}`}
                          data-testid={`service-tab-${phase.id}`}
                          className={styles.folderEarBtn}
                          onClick={() => setSelectedId(phase.id)}
                          onKeyDown={(e) => handleFolderKeyDown(e, idx)}
                        >
                          <span className={styles.folderEarLabel}>{phase.title}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className={styles.folderBodiesLayer}>
                  {servicePhases.map((phase, idx) => {
                    const isActive = idx === activeIndex;
                    const zIndex = isActive ? 10 : idx < activeIndex ? idx + 1 : 4 - idx;
                    const items = getItems(phase);
                    const imgUrl = getImage(phase);
                    const isTransparentArtwork = imgUrl.endsWith('.png');

                    return (
                      <section
                        key={phase.id}
                        id={`folder-panel-${phase.id}`}
                        role="tabpanel"
                        aria-labelledby={`folder-tab-${phase.id}`}
                        aria-hidden={!isActive}
                        className={`${styles.folderBodySheet} ${styles[`folderTone${idx}`]} ${
                          isActive ? styles.folderSheetActive : ''
                        }`}
                        style={
                          {
                            zIndex,
                            '--folder-idx': idx,
                            '--folder-tail': 3 - idx,
                          } as React.CSSProperties
                        }
                      >
                        {isActive ? (
                          <div
                            ref={(el) => {
                              contentRefs.current[idx] = el;
                            }}
                            className={styles.folderInnerGrid}
                          >
                            <ul className={styles.folderServiceList}>
                              {items.map((item) => (
                                <li key={item} className={styles.folderServiceItem}>
                                  <span>{item}</span>
                                  <span className={styles.folderSlash} aria-hidden="true">
                                    {' /'}
                                  </span>
                                </li>
                              ))}
                            </ul>

                            <div className={styles.folderMediaCol}>
                              {isTransparentArtwork ? (
                                <div className={styles.artworkStage}>
                                  <img
                                    src={imgUrl}
                                    alt={`${phase.title} illustration`}
                                    className={styles.artworkImg}
                                    loading="lazy"
                                  />
                                </div>
                              ) : (
                                <div className={styles.photoStage}>
                                  <img
                                    src={imgUrl}
                                    alt={`${phase.title} production photography`}
                                    className={styles.stagePhotoImg}
                                    loading="lazy"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        ) : null}
                      </section>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        ) : (
          /* Handplayed 50/50 rounded split */
          <section className={styles.desktopSplit} aria-label="Services overview">
            <div className={styles.leftCard}>
              <div className={styles.leftTop}>
                <h1 className="editorial-h1">{config.servicesHeading}</h1>
                <p className={styles.introCopy}>{config.servicesDescription}</p>
              </div>

              <div className={styles.phaseList} role="tablist" aria-orientation="vertical">
                {servicePhases.map((phase) => {
                  const isSelected = phase.id === selectedId;
                  return (
                    <button
                      key={phase.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className={`${styles.phaseRow} ${
                        selectedId && !isSelected ? styles.phaseDimmed : styles.phaseActiveRow
                      }`}
                      data-testid={`service-tab-${phase.id}`}
                      onClick={() => setSelectedId(isSelected ? null : phase.id)}
                    >
                      <span className={styles.phaseTitle}>{phase.title}</span>
                      <span
                        className={`${styles.arrowCircle} ${isSelected ? styles.arrowCircleActive : ''}`}
                        aria-hidden="true"
                      >
                        <ArrowRightIcon />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={styles.rightCard}
              role="region"
              aria-label={selectedPhase ? `${selectedPhase.title} details` : 'Production still'}
              data-testid="service-panel"
            >
              <img
                src={selectedPhase ? selectedPhase.imageUrl : DEFAULT_SERVICE_IMAGE}
                alt={
                  selectedPhase
                    ? `${selectedPhase.title} production photography`
                    : 'Crew filming on dark production soundstage'
                }
                className={styles.rightFullImage}
              />

              {selectedPhase ? (
                <div className={styles.detailsOverlay}>
                  <div className={styles.detailsHeader}>
                    <h2 className={styles.detailsHeading}>{selectedPhase.title}</h2>
                    {selectedPhase.description ? (
                      <p className={styles.phaseDesc}>{selectedPhase.description}</p>
                    ) : null}
                  </div>
                  <ul className={styles.subItemList}>
                    {selectedPhase.items.map((item, idx) => (
                      <li key={item} className={styles.subItemRow}>
                        <span className={styles.subIndex}>0{idx + 1}</span>
                        <span className={styles.subLabel}>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </section>
        )}

        {/* Mobile header + accordion */}
        <div className={styles.mobileHeader}>
          <h1 className="editorial-h1">{config.servicesHeading}</h1>
          <p className={styles.introCopy}>{config.servicesDescription}</p>
        </div>

        <section className={styles.mobileAccordion} aria-label="Production service phases mobile">
          {servicePhases.map((phase, idx) => {
            const isOpen = phase.id === selectedId;
            const items = getItems(phase);
            const imgUrl = getImage(phase);
            return (
              <div
                key={phase.id}
                className={`${styles.accordionCard} ${
                  isFolderMode ? styles[`accordionFolderTone${idx}`] : ''
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  className={styles.accordionBtn}
                  onClick={() => setSelectedId(isOpen ? null : phase.id)}
                >
                  <span className={styles.phaseTitle}>{phase.title}</span>
                  <span
                    className={`${styles.arrowCircle} ${isOpen ? styles.arrowRotated : ''}`}
                    aria-hidden="true"
                  >
                    <ArrowRightIcon />
                  </span>
                </button>
                {isOpen ? (
                  <div className={styles.accordionBody}>
                    <img
                      src={imgUrl}
                      alt={phase.title}
                      className={`${styles.accordionImage} ${
                        imgUrl.endsWith('.png') ? styles.accordionArtwork : ''
                      }`}
                      loading="lazy"
                    />
                    {phase.description ? <p className={styles.phaseDesc}>{phase.description}</p> : null}
                    <ul className={styles.subItemListMobile}>
                      {items.map((item, i) => (
                        <li key={item} className={styles.subItemRowMobile}>
                          <span className={styles.subIndex}>0{i + 1}</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            );
          })}
        </section>
      </div>

      <SiteFooter />
    </div>
  );
}
