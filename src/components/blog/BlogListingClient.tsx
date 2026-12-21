'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SiteFooter } from '@/components/footer/SiteFooter';
import { useSite } from '@/components/providers/SiteProvider';
import { routeHref } from '@/lib/assetPath';
import styles from './blog.module.scss';

const BLOG_FILTERS = ['All', 'Case studies', 'Blog'] as const;

/**
 * Editorial blog showcase matching /blog-page:
 * Sticky left typography sidebar with gliding pill capsule toggle + white staggered cards.
 */
export function BlogListingClient() {
  const { config, articles, navigateWithTransition, scrollToTop } = useSite();
  const [filter, setFilter] = useState<(typeof BLOG_FILTERS)[number]>('All');
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [thumbStyle, setThumbStyle] = useState<{ left: number; width: number }>({
    left: 4,
    width: 64,
  });

  const filteredArticles = useMemo(() => {
    if (filter === 'All') return articles;
    return articles.filter((a) => a.category === filter);
  }, [filter, articles]);

  useEffect(() => {
    const idx = BLOG_FILTERS.indexOf(filter);
    const btn = pillRefs.current[idx >= 0 ? idx : 0];
    if (!btn) return;
    const syncThumb = () => {
      setThumbStyle({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    syncThumb();
    window.addEventListener('resize', syncThumb);
    return () => window.removeEventListener('resize', syncThumb);
  }, [filter]);

  return (
    <div className={styles.pageWrap}>
      <div className="container-large">
        <div className={styles.layoutGrid}>
          <aside className={styles.stickySidebar}>
            <h1 className={styles.blogHeading}>{config.blogHeading}</h1>

            <div className={styles.filterTrack} role="tablist" aria-label="Filter articles">
              <span
                className={styles.dynamicPill}
                aria-hidden="true"
                style={{
                  transform: `translateX(${thumbStyle.left}px)`,
                  width: `${thumbStyle.width}px`,
                }}
              />
              {BLOG_FILTERS.map((item, idx) => {
                const isSelected = filter === item;
                return (
                  <button
                    key={item}
                    ref={(el) => {
                      pillRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`${styles.filterPill} ${isSelected ? styles.pillActive : ''}`}
                    data-testid={`blog-filter-${item.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => {
                      setFilter(item);
                      scrollToTop(false);
                    }}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </aside>

          <section className={styles.articleGrid} aria-label="Articles" data-testid="blog-grid">
            {filteredArticles.map((article, idx) => (
              <a
                key={article.slug}
                href={routeHref(`/blog/${article.slug}`)}
                className={`${styles.card} ${idx % 2 === 1 ? styles.cardStagger : ''}`}
                data-cursor="explore"
                data-testid={`blog-card-${article.slug}`}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey) {
                    e.preventDefault();
                    navigateWithTransition(`/blog/${article.slug}`);
                  }
                }}
              >
                <div className={styles.cardMedia}>
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className={styles.cardImg}
                    loading="lazy"
                  />
                </div>
                <div className={styles.cardBody}>
                  <h2 className={styles.cardTitle}>{article.title}</h2>
                  <div className={styles.cardMetaRow}>
                    <span className={styles.cardCategory}>{article.category}</span>
                    <span className={styles.cardDate}>{article.date}</span>
                  </div>
                </div>
              </a>
            ))}
          </section>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
