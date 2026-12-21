'use client';

import React from 'react';
import { RollingPillButton } from '@/components/buttons/RollingPillButton';
import { SiteFooter } from '@/components/footer/SiteFooter';
import { useSite } from '@/components/providers/SiteProvider';
import { routeHref } from '@/lib/assetPath';
import { ArticleItem } from '@/types/site';
import styles from './blog.module.scss';

/**
 * Individual article reader matching /blog/[slug] with dynamic reading time, hero image,
 * body narrative, related articles strip, and Back + Top controls.
 */
export function BlogDetailClient({ article }: { article: ArticleItem }) {
  const { articles, navigateWithTransition, scrollToTop } = useSite();

  const related = articles.filter((item) => item.slug !== article.slug).slice(0, 2);

  return (
    <article className={styles.pageWrap}>
      <div className="container-large">
        <div className={styles.detailHeader}>
          <div className={styles.detailActions}>
            <RollingPillButton label="Back to blog" href="/blog-page" variant="outline-theme" />
          </div>

          <div className={styles.cardMetaRow}>
            <span className={styles.cardCategory}>{article.category}</span>
            <span className={styles.cardReadTime}>
              {article.date} · {article.readTime}
            </span>
          </div>

          <h1 className="editorial-h1">{article.title}</h1>
        </div>

        <div className={styles.detailHeroImageWrap}>
          <img src={article.imageUrl} alt={article.title} className={styles.detailHeroImage} />
        </div>

        <div className={styles.detailBody}>
          <p className={styles.leadExcerpt}>{article.excerpt}</p>
          {article.paragraphs.map((para, idx) => (
            <p key={idx} className={styles.articleParagraph}>
              {para}
            </p>
          ))}
        </div>

        {related.length > 0 ? (
          <section className={styles.relatedSection} aria-label="More stories">
            <h2 className={styles.relatedHeading}>Keep reading</h2>
            <div className={styles.relatedGrid}>
              {related.map((item) => (
                <a
                  key={item.slug}
                  href={routeHref(`/blog/${item.slug}`)}
                  className={styles.card}
                  data-cursor="explore"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey) {
                      e.preventDefault();
                      navigateWithTransition(`/blog/${item.slug}`);
                    }
                  }}
                >
                  <div className={styles.cardMedia}>
                    <img src={item.imageUrl} alt={item.title} className={styles.cardImg} loading="lazy" />
                  </div>
                  <div className={styles.cardBody}>
                    <div className={styles.cardMetaRow}>
                      <span className={styles.cardCategory}>{item.category}</span>
                      <span className={styles.cardReadTime}>{item.readTime}</span>
                    </div>
                    <h3 className={styles.cardTitle}>{item.title}</h3>
                  </div>
                </a>
              ))}
            </div>
          </section>
        ) : null}

        <button
          type="button"
          className={styles.floatingTopBtn}
          aria-label="Scroll to top"
          onClick={() => scrollToTop(false)}
        >
          Top ↑
        </button>
      </div>

      <SiteFooter />
    </article>
  );
}
