'use client';

import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError } from '@/api/baseApi';
import { useValidateCartItem, type Product } from '@/api/useProducts';
import CartDrawer from '@/components/CartDrawer';
import { I18nNamespace, ServerErrorCode } from '@/enum';
import type { CartContextValue, CartItem } from '@/hooks/useCart/props';
import { useNotificationService } from '@/hooks/useNotificationService';
import i18n from '@/i18n';
import type { CartProviderProps } from './props';

export const CartContext = createContext<CartContextValue | null>(null);

export default function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<readonly CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [validatingProductId, setValidatingProductId] = useState<string | null>(null);
  const [recentlyAddedProductId, setRecentlyAddedProductId] = useState<string | null>(null);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { mutateAsync: validateCartItem } = useValidateCartItem();
  const notifications = useNotificationService();

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addItem = useCallback(
    async (product: Product, delta = 1): Promise<boolean> => {
      const existing = items.find((item) => item.product.id === product.id);
      const nextQuantity = (existing?.quantity ?? 0) + delta;

      setValidatingProductId(product.id);
      try {
        const validation = await validateCartItem({ productId: product.id, quantity: nextQuantity });

        setItems((current) => {
          const hasItem = current.some((item) => item.product.id === validation.product.id);
          if (hasItem) {
            return current.map((item) =>
              item.product.id === validation.product.id
                ? { product: validation.product, quantity: validation.requestedQuantity }
                : item,
            );
          }
          return [...current, { product: validation.product, quantity: validation.requestedQuantity }];
        });

        setRecentlyAddedProductId(validation.product.id);
        if (addedTimerRef.current !== null) {
          clearTimeout(addedTimerRef.current);
        }
        addedTimerRef.current = setTimeout(() => {
          setRecentlyAddedProductId(null);
          addedTimerRef.current = null;
        }, 1200);

        return true;
      } catch (error: unknown) {
        if (error instanceof ApiError && error.code === ServerErrorCode.OUT_OF_STOCK) {
          notifications.warning({
            title: i18n.t('cart.outOfStockTitle', { ns: I18nNamespace.COMMON }),
            subtitle: error.message,
          });
        } else {
          const message = error instanceof Error ? error.message : i18n.t('errors.unexpectedResponse', { ns: I18nNamespace.COMMON });
          notifications.error({
            title: i18n.t('cart.validateErrorTitle', { ns: I18nNamespace.COMMON }),
            subtitle: message,
          });
        }
        return false;
      } finally {
        setValidatingProductId(null);
      }
    },
    [items, validateCartItem, notifications],
  );

  const decrementItem = useCallback((productId: string) => {
    setItems((current) =>
      current
        .map((item) =>
          item.product.id === productId ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const totalPriceCents = useMemo(
    () => items.reduce((sum, item) => sum + item.product.priceCents * item.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      totalPriceCents,
      isCartOpen,
      validatingProductId,
      recentlyAddedProductId,
      openCart,
      closeCart,
      addItem,
      decrementItem,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalItems,
      totalPriceCents,
      isCartOpen,
      validatingProductId,
      recentlyAddedProductId,
      openCart,
      closeCart,
      addItem,
      decrementItem,
      removeItem,
      clearCart,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer />
    </CartContext.Provider>
  );
}
