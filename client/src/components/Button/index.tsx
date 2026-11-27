'use client';

import { useTranslation } from 'react-i18next';
import { I18nNamespace } from '@/enum';
import type { ButtonProps } from './props';
import styles from './styles.module.scss';

export default function Button({
  loading = false,
  loadingLabel,
  disabled,
  className,
  children,
  type = 'button',
  ...buttonProps
}: ButtonProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const resolvedLoadingLabel = loadingLabel ?? t('loading');

  return (
    <button
      {...buttonProps}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={[styles.button, className ?? ''].filter(Boolean).join(' ')}
    >
      {loading ? resolvedLoadingLabel : children}
    </button>
  );
}
