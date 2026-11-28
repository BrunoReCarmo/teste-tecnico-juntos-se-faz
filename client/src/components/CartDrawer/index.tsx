'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import Button from '@/components/Button';
import Modal from '@/components/Modal';
import { I18nNamespace } from '@/enum';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { formatPrice } from '@/utils/formatPrice';
import styles from './styles.module.scss';

export default function CartDrawer() {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const router = useRouter();
  const { isAuthenticated, openLoginModal } = useAuth();
  const {
    items,
    totalPriceCents,
    isCartOpen,
    validatingProductId,
    closeCart,
    addItem,
    decrementItem,
    removeItem,
  } = useCart();

  const handleProceedToCheckout = () => {
    closeCart();
    if (!isAuthenticated) {
      openLoginModal();
      return;
    }
    router.push('/checkout');
  };

  return (
    <Modal isOpen={isCartOpen} onClose={closeCart} ariaLabel={t('cart.title')} title={t('cart.title')} size="md">
      <section className={styles.drawer}>
        {items.length === 0 ? (
          <p className={styles.empty}>{t('cart.empty')}</p>
        ) : (
          <>
            <div className={styles.list}>
              <AnimatePresence mode="popLayout" initial={false}>
                {items.map(({ product, quantity }) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: -10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 24, scale: 0.94 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className={styles.item}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={product.imageUrl} alt={product.name} className={styles.thumb} />
                    <div className={styles.info}>
                      <p className={styles.name}>{product.name}</p>
                      <p className={styles.price}>{formatPrice(product.priceCents * quantity)}</p>
                    </div>
                    <div className={styles.controls}>
                      <button
                        type="button"
                        className={styles.qtyButton}
                        aria-label={t('cart.decreaseAriaLabel')}
                        onClick={() => decrementItem(product.id)}
                      >
                        −
                      </button>
                      <motion.span
                        key={quantity}
                        initial={{ scale: 0.8, opacity: 0.6 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.16 }}
                        className={styles.qty}
                      >
                        {quantity}
                      </motion.span>
                      <button
                        type="button"
                        className={styles.qtyButton}
                        aria-label={t('cart.increaseAriaLabel')}
                        disabled={validatingProductId === product.id}
                        onClick={() => void addItem(product, 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className={styles.remove}
                        aria-label={t('cart.remove')}
                        title={t('cart.remove')}
                        onClick={() => removeItem(product.id)}
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M3 6h18" />
                          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          <path d="M10 11v6" />
                          <path d="M14 11v6" />
                        </svg>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className={styles.footer}>
              <span className={styles.totalLabel}>{t('cart.total')}</span>
              <strong className={styles.totalValue}>{formatPrice(totalPriceCents)}</strong>
            </div>

            <Button type="button" onClick={handleProceedToCheckout}>
              {isAuthenticated ? t('checkout.cta') : t('checkout.loginRequired')}
            </Button>
          </>
        )}
      </section>
    </Modal>
  );
}
