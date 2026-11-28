'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import HighlightGlyph from '@/components/HighlightGlyph';
import Modal from '@/components/Modal';
import { I18nNamespace } from '@/enum';
import { formatPrice } from '@/utils/formatPrice';
import type { ProductDetailPanelProps } from './props';
import styles from './styles.module.scss';

export default function ProductDetailPanel({
  product,
  isAdding,
  onAddToCart,
  isMobileOpen = false,
  onClose,
}: ProductDetailPanelProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);

  if (product === null) {
    return null;
  }

  const isOutOfStock = product.stock === 0;

  const stockBadge = (
    <span className={[styles.stockBadge, isOutOfStock ? styles.stockOut : ''].filter(Boolean).join(' ')}>
      {isOutOfStock ? t('store.outOfStock') : t('store.stockCount', { count: product.stock })}
    </span>
  );

  const detailBody = (
    <>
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
      <Link href={`/products/${product.slug}`} className={styles.detailLink} onClick={onClose}>
        {t('store.viewFullDetails')}
      </Link>
    </>
  );

  const ctaButton = (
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
  );

  return (
    <>
      <aside className={styles.panel} aria-label={product.name}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.topBar}>{stockBadge}</div>
            {detailBody}
          </motion.div>
        </AnimatePresence>
        {ctaButton}
      </aside>

      {onClose !== undefined && (
        <div className={styles.mobileModalHost}>
          <Modal
            isOpen={isMobileOpen}
            onClose={onClose}
            ariaLabel={product.name}
            title={product.name}
            headerExtra={stockBadge}
            size="md"
            mobileSheet
          >
            <div className={styles.mobileBody}>
              {detailBody}
              {ctaButton}
            </div>
          </Modal>
        </div>
      )}
    </>
  );
}
