'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { I18nNamespace } from '@/enum';
import type { FooterProps } from './props';
import styles from './styles.module.scss';

export default function Footer({ className }: FooterProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);

  return (
    <footer className={[styles.footer, className ?? ''].filter(Boolean).join(' ')}>
      <div className={styles.brandBlock}>
        <span className={styles.brand}>{t('store.brand')}</span>
        <span className={styles.tagline}>{t('footer.tagline')}</span>
      </div>

      <nav className={styles.links} aria-label={t('store.brand')}>
        <Link href="/">{t('footer.storeLink')}</Link>
        <Link href="/account">{t('footer.accountLink')}</Link>
      </nav>

      <span className={styles.rights}>{t('footer.rights')}</span>
    </footer>
  );
}
