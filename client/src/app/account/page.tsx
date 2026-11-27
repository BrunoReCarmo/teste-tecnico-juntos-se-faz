'use client';

import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTransactions } from '@/api/useTransactions';
import Breadcrumb from '@/components/Breadcrumb';
import type { BreadcrumbItem } from '@/components/Breadcrumb/props';
import Button from '@/components/Button';
import Footer from '@/components/Footer';
import Pagination from '@/components/Pagination';
import StoreSidebar from '@/components/StoreSidebar';
import UserAvatar from '@/components/UserAvatar';
import { AvatarColor, I18nNamespace } from '@/enum';
import { useAuth } from '@/hooks/useAuth';
import { formatPrice } from '@/utils/formatPrice';
import styles from './page.module.scss';

const AVATAR_COLORS: readonly AvatarColor[] = Object.values(AvatarColor);

export default function AccountPage() {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const { user, avatarColor, setAvatarColor, isAuthenticated, openLoginModal, logout } = useAuth();
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useTransactions(isAuthenticated, page, 5);

  const breadcrumbItems = useMemo<readonly BreadcrumbItem[]>(
    () => [{ label: t('footer.storeLink'), href: '/' }, { label: t('account.title') }],
    [t],
  );

  return (
    <div className={styles.shell}>
      <StoreSidebar />

      <main className={styles.main}>
        <Breadcrumb items={breadcrumbItems} />

        <div>
          <h1 className={styles.title}>{t('account.title')}</h1>
          <p className={styles.subtitle}>{t('account.subtitle')}</p>
        </div>

        {!isAuthenticated || user === null ? (
          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>{t('account.unauthenticatedTitle')}</h2>
            <p className={styles.empty}>{t('account.unauthenticatedSubtitle')}</p>
            <Button type="button" className={styles.logoutButton} onClick={openLoginModal}>
              {t('store.loginAction')}
            </Button>
          </section>
        ) : (
          <>
            <section className={styles.card}>
              <h2 className={styles.sectionTitle}>{t('account.profileSection')}</h2>

              <div className={styles.profileRow}>
                <div className={styles.identity}>
                  <UserAvatar name={user.name} color={avatarColor} size="lg" />
                  <div>
                    <p className={styles.userName}>{user.name}</p>
                    <p className={styles.userEmail}>{user.email}</p>
                  </div>
                </div>

                <Button type="button" className={styles.logoutButton} onClick={() => void logout()}>
                  {t('store.logoutAction')}
                </Button>
              </div>

              <div className={styles.paletteBlock}>
                <span className={styles.paletteLabel}>{t('account.avatarColorLabel')}</span>
                <div className={styles.swatches} role="radiogroup" aria-label={t('account.avatarColorLabel')}>
                  {AVATAR_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      role="radio"
                      aria-checked={avatarColor === color}
                      aria-label={color}
                      className={[styles.swatch, avatarColor === color ? styles.swatchActive : '']
                        .filter(Boolean)
                        .join(' ')}
                      style={{ backgroundColor: color }}
                      onClick={() => setAvatarColor(color)}
                    />
                  ))}
                </div>
              </div>
            </section>

            <section className={styles.card}>
              <h2 className={styles.sectionTitle}>{t('account.transactionsSection')}</h2>

              {isLoading ? (
                <p className={styles.empty}>{t('loading')}</p>
              ) : isError ? (
                <p className={styles.empty} role="alert">
                  {t('account.transactionsError')}
                </p>
              ) : (data?.transactions.length ?? 0) === 0 ? (
                <p className={styles.empty}>{t('account.transactionsEmpty')}</p>
              ) : (
                <div className={styles.txList}>
                  {data?.transactions.map((tx) => (
                    <article key={tx.id} className={styles.txItem}>
                      <div className={styles.txTop}>
                        <span className={styles.txRef}>{tx.externalRef}</span>
                        <span className={styles.txStatus}>{t(`account.status.${tx.status}`)}</span>
                      </div>
                      <p className={styles.txItems}>
                        {tx.items.map((item) => `${item.quantity}x ${item.productName}`).join(' • ')}
                      </p>
                      <strong className={styles.txAmount}>{formatPrice(tx.amountCents)}</strong>
                    </article>
                  ))}
                  <Pagination
                    page={data?.pagination?.page ?? page}
                    totalPages={data?.pagination?.totalPages ?? 1}
                    onPageChange={setPage}
                  />
                </div>
              )}
            </section>
          </>
        )}

        <Footer />
      </main>
    </div>
  );
}
