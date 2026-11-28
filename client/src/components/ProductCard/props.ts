import type { Product } from '@/api/useProducts';

/** Props for the `ProductCard` catalog tile. */
export interface ProductCardProps {
  /** Product rendered in the card. */
  readonly product: Product;
  /** Whether this product is currently selected in the detail panel. */
  readonly isSelected: boolean;
  /** Whether server-side stock validation is in progress for this product. */
  readonly isAdding: boolean;
  /** Whether this product was just added successfully (triggers checkmark animation). */
  readonly isJustAdded?: boolean;
  /** Callback invoked when the card is clicked to inspect details. */
  readonly onSelect: (product: Product) => void;
  /** Callback invoked when the quick add-to-cart button is clicked. */
  readonly onAddToCart: (product: Product) => void;
}
