'use client';

import { useMemo } from 'react';
import { commonPtBR } from '@/i18n/locales/pt-BR/common';
import type { StoreSeoSectionProps } from './props';
import styles from './styles.module.scss';

/** Renders a two-column SEO/FAQ institutional block along with Schema.org `FAQPage` JSON-LD. */
export default function StoreSeoSection({ className }: StoreSeoSectionProps) {
  const { heading, items } = commonPtBR.seo;

  const jsonLd = useMemo(
    () =>
      JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((entry) => ({
          '@type': 'Question',
          name: entry.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: entry.answer,
          },
        })),
      }),
    [items],
  );

  return (
    <section
      className={[styles.section, className ?? ''].filter(Boolean).join(' ')}
      aria-labelledby="store-seo-heading"
    >
      <h2 id="store-seo-heading" className={styles.heading}>
        {heading}
      </h2>

      <div className={styles.grid}>
        {items.map((entry) => (
          <article key={entry.question} className={styles.item}>
            <h3 className={styles.question}>{entry.question}</h3>
            <p className={styles.answer}>{entry.answer}</p>
          </article>
        ))}
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </section>
  );
}
