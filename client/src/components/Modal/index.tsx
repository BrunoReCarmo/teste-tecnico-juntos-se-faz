'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nNamespace } from '@/enum';
import type { ModalProps, ModalSize } from './props';
import styles from './styles.module.scss';

const SIZE_CLASS: Readonly<Record<ModalSize, string>> = {
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
};

let openModalCount = 0;

export default function Modal({
  isOpen,
  onClose,
  ariaLabel,
  title,
  headerExtra,
  hideHeader = false,
  size = 'sm',
  mobileSheet = true,
  className,
  children,
}: ModalProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    openModalCount += 1;
    document.documentElement.dataset.modalOpen = 'true';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      openModalCount = Math.max(0, openModalCount - 1);
      if (openModalCount === 0) {
        delete document.documentElement.dataset.modalOpen;
      }
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const hasStructuredHeader = !hideHeader && (title !== undefined || headerExtra !== undefined);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className={[styles.backdrop, mobileSheet ? styles.backdropMobileSheet : ''].filter(Boolean).join(' ')}
          onClick={handleBackdropClick}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={[
              styles.dialog,
              SIZE_CLASS[size],
              mobileSheet ? styles.mobileSheet : '',
              className ?? '',
            ]
              .filter(Boolean)
              .join(' ')}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
          >
            {mobileSheet && (
              <div className={styles.sheetGrip} aria-hidden="true">
                <span className={styles.sheetHandle} />
              </div>
            )}

            {hasStructuredHeader ? (
              <header className={styles.header}>
                <div className={styles.headerMeta}>
                  {title !== undefined && <h2 className={styles.headerTitle}>{title}</h2>}
                  {headerExtra !== undefined && <div className={styles.headerExtra}>{headerExtra}</div>}
                </div>
                <button
                  type="button"
                  className={styles.closeBtn}
                  aria-label={t('modal.closeAriaLabel')}
                  onClick={onClose}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
                  </svg>
                </button>
              </header>
            ) : (
              !hideHeader && (
                <button
                  type="button"
                  className={styles.floatingClose}
                  aria-label={t('modal.closeAriaLabel')}
                  onClick={onClose}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
                  </svg>
                </button>
              )
            )}

            <div className={styles.body}>{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
