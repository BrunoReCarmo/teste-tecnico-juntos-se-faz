'use client';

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
    <div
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
    </div>
  );
}

export default function ToastContainer({ items, onDismiss }: ToastContainerProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      className={styles.container}
      aria-label={t('notifications.regionAriaLabel')}
      aria-live="polite"
    >
      {items.map((item) => (
        <Toast key={item.id} item={item} onDismiss={onDismiss} />
      ))}
    </section>
  );
}
