'use client';

import { useTranslation } from 'react-i18next';
import type { ProductHighlightIcon } from '@/api/useProducts';
import { I18nNamespace } from '@/enum';
import { formatPrice } from '@/utils/formatPrice';
import type { ProductDetailPanelProps } from './props';
import styles from './styles.module.scss';

function HighlightGlyph({ icon }: { readonly icon: ProductHighlightIcon }) {
  switch (icon) {
    case 'moon':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
        </svg>
      );
    case 'battery':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="2" y="7" width="18" height="10" rx="2" />
          <path d="M22 11v2" />
        </svg>
      );
    case 'cpu':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
        </svg>
      );
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
  }
}

export default function ProductDetailPanel({ product, isAdding, onAddToCart }: ProductDetailPanelProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);

  if (product === null) {
    return null;
  }

  const isOutOfStock = product.stock === 0;

  return (
    <aside className={styles.panel} aria-label={product.name}>
      <div>
        <div className={styles.topBar}>
          <span className={[styles.stockBadge, isOutOfStock ? styles.stockOut : ''].filter(Boolean).join(' ')}>
            {isOutOfStock ? t('store.outOfStock') : t('store.stockCount', { count: product.stock })}
          </span>
        </div>

        <div className={styles.showcase}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.imageUrl} alt={product.name} className={styles.image} />
        </div>

        <div className={styles.header}>
          <h2 className={styles.title}>{product.name}</h2>
          <span className={styles.subtitle}>({product.subtitle})</span>
        </div>

        <div className={styles.highlights}>
          {product.highlights.slice(0, 3).map((item) => (
            <div key={item.label} className={styles.highlightCard}>
              <span className={styles.highlightIcon}>
                <HighlightGlyph icon={item.icon} />
              </span>
              <span className={styles.highlightLabel}>{item.label}</span>
            </div>
          ))}
        </div>

        <p className={styles.description}>{product.description}</p>
      </div>

      <button
        type="button"
        className={styles.cta}
        disabled={isAdding}
        onClick={() => onAddToCart(product)}
      >
        <span className={styles.ctaLeft}>
          <span className={styles.ctaIcon}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 7h12l-1 13H7L6 7z" />
              <path d="M9 7V5a3 3 0 016 0v2" />
            </svg>
          </span>
          <span className={styles.ctaText}>
            {isAdding ? t('store.addingToCart') : t('store.addToCart')}
          </span>
        </span>
        <span className={styles.ctaPrice}>{formatPrice(product.priceCents)}</span>
      </button>
    </aside>
  );
}
