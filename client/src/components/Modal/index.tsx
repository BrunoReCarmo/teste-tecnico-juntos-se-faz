'use client';

import { useEffect, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nNamespace } from '@/enum';
import type { ModalProps } from './props';
import styles from './styles.module.scss';

export default function Modal({ isOpen, onClose, ariaLabel, children }: ModalProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div className={styles.backdrop} onClick={handleBackdropClick}>
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-label={ariaLabel}>
        <button
          type="button"
          className={styles.close}
          aria-label={t('modal.closeAriaLabel')}
          onClick={onClose}
        >
          ×
        </button>
        {children}
      </div>
    </div>
  );
}
