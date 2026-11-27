import type { Product } from '@/api/useProducts';

/** Props for the right-hand `ProductDetailPanel` showcase. */
export interface ProductDetailPanelProps {
  /** Currently selected product to display, or `null` when none is available. */
  readonly product: Product | null;
  /** Whether server-side stock validation is in progress for the displayed product. */
  readonly isAdding: boolean;
  /** Callback invoked when the primary add-to-cart button is clicked. */
  readonly onAddToCart: (product: Product) => void;
  /** Controls visibility of the bottom-sheet modal on mobile viewports (`<= 1120px`). */
  readonly isMobileOpen?: boolean;
  /** Optional callback to dismiss the panel in responsive layouts. */
  readonly onClose?: () => void;
}
