'use client';

import { useTranslation } from 'react-i18next';
import Button from '@/components/Button';
import StoreHeader from '@/components/StoreHeader';
import { I18nNamespace } from '@/enum';
import { useAuth } from '@/hooks/useAuth';
import styles from './page.module.scss';

export default function Home() {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const { user, isAuthenticated, openLoginModal } = useAuth();

  return (
    <div className={styles.page}>
      <StoreHeader />
      <main className={styles.hero}>
        <h1 className={styles.title}>{t('store.heroTitle')}</h1>
        <p className={styles.subtitle}>
          {isAuthenticated && user !== null
            ? t('store.heroAuthenticated', { name: user.name })
            : t('store.heroSubtitle')}
        </p>
        {!isAuthenticated && (
          <Button className={styles.cta} onClick={openLoginModal}>
            {t('store.loginAction')}
          </Button>
        )}
      </main>
    </div>
  );
}
