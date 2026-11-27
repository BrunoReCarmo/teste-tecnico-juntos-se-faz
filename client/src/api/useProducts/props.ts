import type { PaginationMeta } from '@/api/baseApi';
import type { Product } from '@/entities/products';
import type { ProductReview } from '@/entities/reviews';

export type { Product, ProductHighlight, ProductHighlightIcon } from '@/entities/products';
export type { ProductReview } from '@/entities/reviews';

/** Response envelope for `GET /products`. */
export interface ProductsListResponse {
  /** List of active products matching the applied filters. */
  readonly products: readonly Product[];
  /** Optional pagination metadata returned by the server. */
  readonly pagination?: PaginationMeta;
}

/** Response envelope for `GET /products/:idOrSlug`. */
export interface ProductDetailResponse {
  /** Detailed product entity. */
  readonly product: Product;
  /** Customer reviews associated with the product. */
  readonly reviews: readonly ProductReview[];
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
