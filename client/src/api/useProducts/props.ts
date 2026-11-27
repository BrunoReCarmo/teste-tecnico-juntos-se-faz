import type { Product } from '@/entities/products';

export type { Product, ProductHighlight, ProductHighlightIcon } from '@/entities/products';

/** Response envelope for `GET /products`. */
export interface ProductsListResponse {
  /** List of active products matching the applied filters. */
  readonly products: readonly Product[];
}

/** Request payload sent to `POST /cart/validate`. */
export interface ValidateCartItemRequest {
  /** Identifier of the product to validate. */
  readonly productId: string;
  /** Total desired quantity in the cart for this product. */
  readonly quantity: number;
}

/** Response envelope for `POST /cart/validate` when stock is sufficient. */
export interface ValidateCartItemResponse {
  /** Confirms the requested quantity is available. */
  readonly available: true;
  /** Latest product snapshot returned by the server. */
  readonly product: Product;
  /** Validated and approved quantity. */
  readonly requestedQuantity: number;
  /** Remaining stock after accounting for the requested quantity. */
  readonly remainingStock: number;
}
