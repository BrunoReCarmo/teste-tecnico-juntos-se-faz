'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useChangePassword } from '@/api/useChangePassword';
import { useTransactions } from '@/api/useTransactions';
import Breadcrumb from '@/components/Breadcrumb';
import type { BreadcrumbItem } from '@/components/Breadcrumb/props';
import Button from '@/components/Button';
import ErrorFeedback from '@/components/ErrorFeedback';
import Footer from '@/components/Footer';
import Pagination from '@/components/Pagination';
import { TransactionSkeletonList } from '@/components/Skeleton';
import StoreSidebar from '@/components/StoreSidebar';
import TextField from '@/components/TextField';
import UserAvatar from '@/components/UserAvatar';
import { ACCOUNT_TABS, AVATAR_COLORS, TRANSACTIONS_PAGE_SIZE } from '@/constants';
import { AccountTab, I18nNamespace, TransactionStatus } from '@/enum';
import { useAuth } from '@/hooks/useAuth';
import { formatPrice } from '@/utils/formatPrice';
import styles from './page.module.scss';

type PasswordFormState = {
  readonly currentPassword: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
};

type PasswordErrors = Partial<Record<keyof PasswordFormState, string>>;

const STATUS_BADGE_CLASS: Readonly<Record<TransactionStatus, string>> = {
  [TransactionStatus.APPROVED]: styles.txStatusApproved,
  [TransactionStatus.FAILED]: styles.txStatusFailed,
  [TransactionStatus.PENDING]: styles.txStatusPending,
  [TransactionStatus.REFUNDED]: styles.txStatusRefunded,
};

const STATUS_ITEM_CLASS: Readonly<Record<TransactionStatus, string>> = {
  [TransactionStatus.APPROVED]: '',
  [TransactionStatus.FAILED]: styles.txItemFailed,
  [TransactionStatus.PENDING]: styles.txItemPending,
  [TransactionStatus.REFUNDED]: styles.txItemRefunded,
};

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

export default function AccountPage() {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const { user, avatarColor, setAvatarColor, isAuthenticated, openLoginModal, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<AccountTab>(AccountTab.PROFILE);
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } = useTransactions(
    isAuthenticated,
    page,
    TRANSACTIONS_PAGE_SIZE,
  );
  const {
    mutateAsync: changePassword,
    isPending: isChangingPassword,
    error: passwordServerError,
    fieldErrors: passwordFieldErrors,
    reset: resetPasswordMutation,
  } = useChangePassword();

  const [passwordForm, setPasswordForm] = useState<PasswordFormState>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState<PasswordErrors>({});

  const handlePasswordChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = event.target;
      setPasswordForm((current) => ({ ...current, [name]: value }));
      setPasswordErrors((current) => ({ ...current, [name]: undefined }));
      if (passwordServerError !== null) {
        resetPasswordMutation();
      }
    },
    [passwordServerError, resetPasswordMutation],
  );

  const handleUpdatePassword = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const nextErrors: PasswordErrors = {};
      if (passwordForm.currentPassword.trim().length === 0) {
        nextErrors.currentPassword = t('account.currentPasswordRequiredError');
      }
      if (passwordForm.newPassword.length < 6) {
        nextErrors.newPassword = t('account.passwordTooShortError');
      }
      if (passwordForm.confirmPassword !== passwordForm.newPassword) {
        nextErrors.confirmPassword = t('account.passwordMismatchError');
      }

      if (Object.keys(nextErrors).length > 0) {
        setPasswordErrors(nextErrors);
        return;
      }

      try {
        await changePassword({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        });
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setPasswordErrors({});
      } catch {
        // Toast e erro de servidor já tratados pelo hook useChangePassword.
      }
    },
    [changePassword, passwordForm, t],
  );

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
            <nav className={styles.tabs} role="tablist" aria-label={t('account.title')}>
              {ACCOUNT_TABS.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={[styles.tab, isActive ? styles.tabActive : ''].filter(Boolean).join(' ')}
                    onClick={() => setActiveTab(tab)}
                  >
                    {t(`account.tabs.${tab}`)}
                  </button>
                );
              })}
            </nav>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
            {activeTab === AccountTab.ORDERS && (
              <section className={styles.card} role="tabpanel">
                <h2 className={styles.sectionTitle}>{t('account.transactionsSection')}</h2>

                {isLoading ? (
                  <TransactionSkeletonList count={3} />
                ) : isError ? (
                  <ErrorFeedback
                    statusCode={error?.status}
                    title={t('account.transactionsError')}
                    description={error?.message}
                    onRetry={() => void refetch()}
                  />
                ) : (data?.transactions.length ?? 0) === 0 ? (
                  <p className={styles.empty}>{t('account.transactionsEmpty')}</p>
                ) : (
                  <div className={styles.txList}>
                    {data?.transactions.map((tx) => (
                      <article
                        key={tx.id}
                        className={[styles.txItem, STATUS_ITEM_CLASS[tx.status]].filter(Boolean).join(' ')}
                      >
                        <div className={styles.txTop}>
                          <div className={styles.txMeta}>
                            <span className={styles.txRef}>{tx.externalRef}</span>
                            <span className={styles.txDate}>{formatDateTime(tx.createdAt)}</span>
                          </div>
                          <span
                            className={[styles.txStatus, STATUS_BADGE_CLASS[tx.status]]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            {t(`account.status.${tx.status}`)}
                          </span>
                        </div>
                        <p className={styles.txItems}>
                          {tx.items.map((item) => `${item.quantity}x ${item.productName}`).join(' • ')}
                        </p>
                        {tx.status === TransactionStatus.FAILED && tx.failureReason !== undefined && (
                          <p className={styles.txFailureReason} role="alert">
                            {tx.failureReason}
                          </p>
                        )}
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
            )}

            {activeTab === AccountTab.PROFILE && (
              <section className={styles.card} role="tabpanel">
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
            )}

            {activeTab === AccountTab.SECURITY && (
              <section className={styles.card} role="tabpanel">
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>{t('account.securitySection')}</h2>
                  <p className={styles.sectionDesc}>{t('account.securitySubtitle')}</p>
                </div>

                <form className={styles.formGrid} onSubmit={(e) => void handleUpdatePassword(e)} noValidate>
                  {passwordServerError !== null && Object.keys(passwordFieldErrors).length === 0 && (
                    <p className={`${styles.txFailureReason} ${styles.fullSpan}`} role="alert">
                      {passwordServerError.message}
                    </p>
                  )}
                  <div className={styles.fullSpan}>
                    <TextField
                      id="account-current-password"
                      name="currentPassword"
                      type="password"
                      label={t('account.currentPasswordLabel')}
                      value={passwordForm.currentPassword}
                      onChange={handlePasswordChange}
                      error={passwordErrors.currentPassword ?? passwordFieldErrors.currentPassword}
                    />
                  </div>
                  <TextField
                    id="account-new-password"
                    name="newPassword"
                    type="password"
                    label={t('account.newPasswordLabel')}
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    error={passwordErrors.newPassword ?? passwordFieldErrors.newPassword}
                  />
                  <TextField
                    id="account-confirm-password"
                    name="confirmPassword"
                    type="password"
                    label={t('account.confirmPasswordLabel')}
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    error={passwordErrors.confirmPassword}
                  />
                  <div className={`${styles.formActions} ${styles.fullSpan}`}>
                    <Button type="submit" loading={isChangingPassword} style={{ width: 'auto' }}>
                      {t('account.updatePasswordCta')}
                    </Button>
                  </div>
                </form>
              </section>
            )}
              </motion.div>
            </AnimatePresence>
          </>
        )}

        <Footer />
      </main>
    </div>
  );
}
