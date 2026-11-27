'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import Button from '@/components/Button';
import { I18nNamespace } from '@/enum';
import type { ErrorFeedbackProps } from './props';
import styles from './styles.module.scss';

export default function ErrorFeedback({
  statusCode,
  title,
  description,
  onRetry,
  retryLabel,
  backHref,
  backLabel,
  fullPage = false,
}: ErrorFeedbackProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);

  return (
    <section
      className={[styles.wrapper, fullPage ? styles.fullPage : ''].filter(Boolean).join(' ')}
      role="alert"
      aria-live="assertive"
    >
      <span className={styles.badgeRow}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
          <path d="M12 8v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="16.5" r="1" fill="currentColor" />
        </svg>
        {statusCode !== undefined && statusCode !== null ? `HTTP ${statusCode}` : 'Erro'}
      </span>

      <h2 className={styles.title}>{title}</h2>
      {description !== undefined && <p className={styles.description}>{description}</p>}

      {(onRetry !== undefined || backHref !== undefined) && (
        <div className={styles.actions}>
          {onRetry !== undefined && (
            <Button type="button" onClick={onRetry} style={{ width: 'auto' }}>
              {retryLabel ?? t('errors.retryCta')}
            </Button>
          )}
          {backHref !== undefined && (
            <Link href={backHref} className={styles.linkBtn}>
              {backLabel ?? t('errors.backHomeCta')}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
