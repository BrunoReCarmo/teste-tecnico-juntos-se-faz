'use client';

import { useTranslation } from 'react-i18next';
import { I18nNamespace } from '@/enum';
import type { PaginationProps } from './props';
import styles from './styles.module.scss';

export default function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);

  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav className={styles.nav} aria-label={t('pagination.ariaLabel')}>
      <button
        type="button"
        className={styles.button}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {t('pagination.previous')}
      </button>

      {pages.map((num) => (
        <button
          key={num}
          type="button"
          className={[styles.button, num === page ? styles.active : ''].filter(Boolean).join(' ')}
          aria-current={num === page ? 'page' : undefined}
          onClick={() => onPageChange(num)}
        >
          {num}
        </button>
      ))}

      <button
        type="button"
        className={styles.button}
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        {t('pagination.next')}
      </button>
    </nav>
  );
}
