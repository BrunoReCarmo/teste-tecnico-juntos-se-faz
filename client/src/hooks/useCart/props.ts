import type { Product } from '@/api/useProducts/props';

/** Single item stored in the shopping cart. */
export interface CartItem {
  /** Public product data. */
  readonly product: Product;
  /** Stock-validated quantity for this product. */
  readonly quantity: number;
}

/** Context value exposed by `useCart`. */
export interface CartContextValue {
  /** Current list of items in the cart. */
  readonly items: readonly CartItem[];
  /** Total unit count across all cart items. */
  readonly totalItems: number;
  /** Total cart value in cents. */
  readonly totalPriceCents: number;
  /** Whether the cart drawer/modal is currently open. */
  readonly isCartOpen: boolean;
  /** Product ID currently undergoing server-side stock validation, or `null`. */
  readonly validatingProductId: string | null;
  /** Product ID that was just added successfully (briefly set for checkmark animation). */
  readonly recentlyAddedProductId: string | null;
  /** Opens the cart drawer. */
  readonly openCart: () => void;
  /** Closes the cart drawer. */
  readonly closeCart: () => void;
  /** Validates stock on the server and adds/increments the product in the cart. */
  readonly addItem: (product: Product, delta?: number) => Promise<boolean>;
  /** Decrements item quantity by 1 (removes the item if it reaches 0). */
  readonly decrementItem: (productId: string) => void;
  /** Removes the item completely from the cart. */
  readonly removeItem: (productId: string) => void;
  /** Clears all items from the cart. */
  readonly clearCart: () => void;
}
