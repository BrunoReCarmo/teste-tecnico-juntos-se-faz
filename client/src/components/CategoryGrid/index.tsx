'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { I18nNamespace, ProductCategory } from '@/enum';
import type { CategoryGridProps } from './props';
import styles from './styles.module.scss';

export const CATEGORY_CARDS: readonly { readonly id: ProductCategory; readonly imageUrl: string }[] = [
  {
    id: ProductCategory.WEARABLES,
    imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=240&q=75',
  },
  {
    id: ProductCategory.AUDIO,
    imageUrl: 'https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3?auto=format&fit=crop&w=240&q=75',
  },
  {
    id: ProductCategory.COMPUTERS,
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=240&q=75',
  },
  {
    id: ProductCategory.MOBILE,
    imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=240&q=75',
  },
  {
    id: ProductCategory.ACCESSORIES,
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=240&q=75',
  },
];

export default function CategoryGrid({ activeCategory, showAllLink = true }: CategoryGridProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);

  return (
    <section className={styles.section} aria-label={t('store.categoriesTitle')}>
      <div className={styles.header}>
        <h2 className={styles.title}>{t('store.categoriesTitle')}</h2>
        {showAllLink && (
          <Link href="/categories" className={styles.showAll}>
            {t('store.showAllCategories')}
          </Link>
        )}
      </div>

      <div className={styles.grid}>
        {CATEGORY_CARDS.map((card) => {
          const isSelected = activeCategory === card.id;
          return (
            <Link
              key={card.id}
              href={`/categories/${card.id}`}
              className={[styles.card, isSelected ? styles.active : ''].filter(Boolean).join(' ')}
            >
              <span className={styles.thumbBox}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={card.imageUrl} alt="" className={styles.thumb} loading="lazy" />
              </span>
              <span className={styles.label}>{t(`store.categories.${card.id}`)}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
