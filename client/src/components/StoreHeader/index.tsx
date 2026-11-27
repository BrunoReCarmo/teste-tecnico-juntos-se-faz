'use client';

import { useTranslation } from 'react-i18next';
import Button from '@/components/Button';
import { I18nNamespace } from '@/enum';
import { useAuth } from '@/hooks/useAuth';
import type { StoreHeaderProps } from './props';
import styles from './styles.module.scss';

export default function StoreHeader({ className }: StoreHeaderProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const { user, isAuthenticated, openLoginModal, logout } = useAuth();

  return (
    <header className={[styles.header, className ?? ''].filter(Boolean).join(' ')}>
      <span className={styles.brand}>{t('store.brand')}</span>

      <div className={styles.actions}>
        {isAuthenticated && user !== null ? (
          <>
            <span className={styles.userName}>{user.name}</span>
            <Button className={styles.actionButton} onClick={() => void logout()}>
              {t('store.logoutAction')}
            </Button>
          </>
        ) : (
          <Button className={styles.actionButton} onClick={openLoginModal}>
            {t('store.loginAction')}
          </Button>
        )}
      </div>
    </header>
  );
}
