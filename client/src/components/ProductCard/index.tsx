'use client';

import { AnimatePresence, motion } from 'framer-motion';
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
  isJustAdded = false,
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
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.99 }}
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
          className={[styles.quickAdd, isJustAdded ? styles.quickAddAdded : ''].filter(Boolean).join(' ')}
          onClick={handleQuickAdd}
          disabled={isAdding}
          aria-label={`${t('store.addToCart')} ${product.name}`}
          title={t('store.addToCart')}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isJustAdded ? (
              <motion.svg
                key="check"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ scale: 0.4, opacity: 0, rotate: -20 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                aria-hidden="true"
              >
                <path d="M20 6L9 17l-5-5" />
              </motion.svg>
            ) : (
              <motion.svg
                key="bag"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ duration: 0.16 }}
                aria-hidden="true"
              >
                <path d="M6 7h12l-1 13H7L6 7z" />
                <path d="M9 7V5a3 3 0 016 0v2" />
              </motion.svg>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.article>
  );
}
