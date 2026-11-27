'use client';

import type { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nNamespace } from '@/enum';
import { formatPrice } from '@/utils/formatPrice';
import type { ProductCardProps } from './props';
import styles from './styles.module.scss';

export default function ProductCard({
  product,
  isSelected,
  isAdding,
  onSelect,
  onAddToCart,
}: ProductCardProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const isOutOfStock = product.stock === 0;

  const handleQuickAdd = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onAddToCart(product);
  };

  return (
    <article
      className={[styles.card, isSelected ? styles.selected : ''].filter(Boolean).join(' ')}
      onClick={() => onSelect(product)}
    >
      <div>
        <div className={styles.imageBox}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.imageUrl} alt={product.name} className={styles.image} loading="lazy" />
          {isOutOfStock && <span className={styles.soldOutTag}>{t('store.outOfStock')}</span>}
        </div>

        <div className={styles.titleRow}>
          <h3 className={styles.name}>{product.name}</h3>
          <span
            className={styles.ratingBadge}
            aria-label={t('store.ratingLabel', { rating: product.rating.toFixed(1) })}
          >
            <span className={styles.star} aria-hidden="true">
              ★
            </span>
            {product.rating.toFixed(1)}
          </span>
        </div>

        <p className={styles.description}>{product.description}</p>

        {product.highlights.length > 0 && (
          <ul className={styles.highlights} aria-label={product.subtitle}>
            {product.highlights.slice(0, 2).map((item) => (
              <li key={item.label} className={styles.highlightChip}>
                {item.label}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.bottom}>
        <div className={styles.priceGroup}>
          <span className={styles.price}>{formatPrice(product.priceCents)}</span>
          <span className={styles.installment}>
            12x de {formatPrice(Math.ceil(product.priceCents / 12))}
          </span>
        </div>
        <button
          type="button"
          className={styles.quickAdd}
          onClick={handleQuickAdd}
          disabled={isAdding}
          aria-label={`${t('store.addToCart')} ${product.name}`}
          title={t('store.addToCart')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 7h12l-1 13H7L6 7z" />
            <path d="M9 7V5a3 3 0 016 0v2" />
          </svg>
        </button>
      </div>
    </article>
  );
}
