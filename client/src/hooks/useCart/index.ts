'use client';

import { useContext } from 'react';
import { CartContext } from '@/providers/CartProvider';
import type { CartContextValue } from './props';

export type { CartContextValue, CartItem } from './props';

/** Hook para consultar e manipular o carrinho com validação de estoque no back-end. */
export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (context === null) {
    throw new Error('useCart deve ser utilizado dentro de CartProvider.');
  }
  return context;
}
