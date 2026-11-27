'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useProducts } from '@/api/useProducts';
import Modal from '@/components/Modal';
import { QUICK_CATEGORIES } from '@/constants';
import { I18nNamespace } from '@/enum';
import { formatPrice } from '@/utils/formatPrice';
import type { SearchModalProps } from './props';
import styles from './styles.module.scss';

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = useProducts({ search: query });
  const products = data?.products ?? [];

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      ariaLabel={t('store.searchAriaLabel')}
      size="lg"
      hideHeader
    >
      <div className={styles.inputBar}>
          <svg
            className={styles.searchIcon}
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            className={styles.input}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('store.searchPlaceholder')}
            aria-label={t('store.searchAriaLabel')}
          />
          <kbd className={styles.kbd}>ESC</kbd>
        </div>

        <div className={styles.body}>
          {query.trim().length === 0 && (
            <>
              <span className={styles.sectionLabel}>{t('store.searchQuickCategories')}</span>
              <div className={styles.chips}>
                {QUICK_CATEGORIES.map((category) => (
                  <Link
                    key={category}
                    href={`/categories/${category}`}
                    className={styles.chip}
                    onClick={handleClose}
                  >
                    {t(`store.categories.${category}`)}
                  </Link>
                ))}
              </div>
            </>
          )}

          {isLoading ? (
            <p className={styles.empty}>{t('loading')}</p>
          ) : products.length === 0 ? (
            <p className={styles.empty}>{t('store.searchNoResults', { query: query.trim() })}</p>
          ) : (
            <div className={styles.results}>
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className={styles.resultItem}
                  onClick={handleClose}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={product.imageUrl} alt={product.name} className={styles.thumb} />
                  <div className={styles.resultInfo}>
                    <p className={styles.resultName}>{product.name}</p>
                    <p className={styles.resultSub}>{product.subtitle}</p>
                  </div>
                  <strong className={styles.resultPrice}>{formatPrice(product.priceCents)}</strong>
                </Link>
              ))}
            </div>
          )}
        </div>
    </Modal>
  );
}
