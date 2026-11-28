'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { I18nNamespace, NotificationType } from '@/enum';
import type { ToastContainerProps, ToastProps } from './props';
import styles from './styles.module.scss';

const VARIANT_CLASS: Readonly<Record<NotificationType, string>> = {
  [NotificationType.SUCCESS]: styles.success,
  [NotificationType.ERROR]: styles.error,
  [NotificationType.WARNING]: styles.warning,
};

export function Toast({ item, onDismiss }: ToastProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const role = item.type === NotificationType.ERROR ? 'alert' : 'status';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 28, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 32, scale: 0.94 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={[styles.toast, VARIANT_CLASS[item.type]].join(' ')}
      role={role}
      data-toast-type={item.type}
    >
      <div className={styles.content}>
        <strong className={styles.title}>{item.title}</strong>
        {item.subtitle !== undefined && item.subtitle.length > 0 && (
          <p className={styles.subtitle}>{item.subtitle}</p>
        )}
      </div>
      <button
        type="button"
        className={styles.close}
        aria-label={t('notifications.closeAriaLabel')}
        onClick={() => onDismiss(item.id)}
      >
        ×
      </button>
      <div className={styles.progressTrack} aria-hidden="true">
        <motion.span
          className={styles.progressBar}
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: 5, ease: 'linear' }}
        />
      </div>
    </motion.div>
  );
}

export default function ToastContainer({ items, onDismiss }: ToastContainerProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);

  return (
    <section
      className={styles.container}
      aria-label={t('notifications.regionAriaLabel')}
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((item) => (
          <Toast key={item.id} item={item} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </section>
  );
}
