'use client';

import { useTranslation } from 'react-i18next';
import { useCheckout } from '@/api/useTransactions';
import Button from '@/components/Button';
import Modal from '@/components/Modal';
import { I18nNamespace } from '@/enum';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { formatPrice } from '@/utils/formatPrice';
import styles from './styles.module.scss';

export default function CartDrawer() {
  const { t } = useTranslation(I18nNamespace.COMMON);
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
    clearCart,
  } = useCart();
  const { mutateAsync: checkout, isPending: isCheckingOut } = useCheckout();

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      closeCart();
      openLoginModal();
      return;
    }

    try {
      await checkout({
        items: items.map(({ product, quantity }) => ({ productId: product.id, quantity })),
      });
      clearCart();
      closeCart();
    } catch {
      // Error toast is already handled by useCheckout.
    }
  };

  return (
    <Modal isOpen={isCartOpen} onClose={closeCart} ariaLabel={t('cart.title')}>
      <section className={styles.drawer}>
        <h2 className={styles.title}>{t('cart.title')}</h2>

        {items.length === 0 ? (
          <p className={styles.empty}>{t('cart.empty')}</p>
        ) : (
          <>
            <div className={styles.list}>
              {items.map(({ product, quantity }) => (
                <div key={product.id} className={styles.item}>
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
                    <span className={styles.qty}>{quantity}</span>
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
                      onClick={() => removeItem(product.id)}
                    >
                      {t('cart.remove')}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.footer}>
              <span className={styles.totalLabel}>{t('cart.total')}</span>
              <strong className={styles.totalValue}>{formatPrice(totalPriceCents)}</strong>
            </div>

            <Button
              type="button"
              loading={isCheckingOut}
              loadingLabel={t('checkout.processing')}
              onClick={() => void handleCheckout()}
            >
              {isAuthenticated ? t('checkout.cta') : t('checkout.loginRequired')}
            </Button>
          </>
        )}
      </section>
    </Modal>
  );
}
