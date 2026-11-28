'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import UserAvatar from '@/components/UserAvatar';
import { I18nNamespace } from '@/enum';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useSearch } from '@/hooks/useSearch';
import { useTheme } from '@/hooks/useTheme';
import { formatPrice } from '@/utils/formatPrice';
import type { StoreSidebarProps } from './props';
import styles from './styles.module.scss';

export default function StoreSidebar({ onResetFilters }: StoreSidebarProps) {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const { user, avatarColor, isAuthenticated, openLoginModal } = useAuth();
  const { totalItems, totalPriceCents, openCart } = useCart();
  const { isOpen: isSearchOpen, toggleSearch } = useSearch();
  const { isDark, toggleTheme } = useTheme();

  return (
    <>
      <aside className={styles.rail} aria-label={t('store.brand')}>
      <Link
        href="/"
        className={styles.brandButton}
        onClick={onResetFilters}
        aria-label={t('store.brand')}
        title={t('store.brand')}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      </Link>

      <nav className={styles.nav}>
        <Link
          href="/"
          className={[styles.iconButton, !isSearchOpen ? styles.active : ''].filter(Boolean).join(' ')}
          onClick={onResetFilters}
          aria-label={t('store.brand')}
          title={t('store.brand')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 9l9-6 9 6v11a1 1 0 01-1 1H4a1 1 0 01-1-1V9z" />
          </svg>
        </Link>

        <button
          type="button"
          className={[styles.iconButton, isSearchOpen ? styles.active : ''].filter(Boolean).join(' ')}
          onClick={toggleSearch}
          aria-label={t('store.searchAriaLabel')}
          title={t('store.searchAriaLabel')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
        </button>

        <button
          type="button"
          className={styles.iconButton}
          onClick={openCart}
          aria-label={t('cart.openAriaLabel')}
          title={t('cart.openAriaLabel')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M6 7h12l-1 13H7L6 7z" />
            <path d="M9 7V5a3 3 0 016 0v2" />
          </svg>
          {totalItems > 0 && <span className={styles.badge}>{totalItems}</span>}
        </button>

        <button
          type="button"
          className={styles.iconButton}
          onClick={toggleTheme}
          aria-label={isDark ? t('theme.switchToLight') : t('theme.switchToDark')}
          title={isDark ? t('theme.switchToLight') : t('theme.switchToDark')}
        >
          {isDark ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
            </svg>
          )}
        </button>
      </nav>

      <div className={styles.footer}>
        {isAuthenticated && user !== null ? (
          <Link
            href="/account"
            aria-label={t('store.accountAction')}
            title={`${user.name} — ${t('store.accountAction')}`}
          >
            <UserAvatar name={user.name} color={avatarColor} size="sm" />
          </Link>
        ) : (
          <button
            type="button"
            className={styles.iconButton}
            onClick={openLoginModal}
            aria-label={t('store.loginAction')}
            title={t('store.loginAction')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20a8 8 0 0116 0" />
            </svg>
          </button>
        )}
      </div>
      </aside>

      <motion.button
        type="button"
        className={styles.mobileCartFab}
        onClick={openCart}
        whileTap={{ scale: 0.94 }}
        aria-label={t('cart.openAriaLabel')}
      >
        <span className={styles.fabIconWrap}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M6 7h12l-1 13H7L6 7z" />
            <path d="M9 7V5a3 3 0 016 0v2" />
          </svg>
          {totalItems > 0 && (
            <motion.span
              key={totalItems}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.18 }}
              className={styles.fabCount}
            >
              {totalItems}
            </motion.span>
          )}
        </span>
        {totalItems > 0 && <span className={styles.fabPrice}>{formatPrice(totalPriceCents)}</span>}
      </motion.button>
    </>
  );
}
