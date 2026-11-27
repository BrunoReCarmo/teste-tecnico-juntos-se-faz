import type { ProductCategory } from '@/enum';
import type { ProductHighlight } from './highlights';

export type { ProductHighlight, ProductHighlightIcon } from './highlights';

/** Public product entity returned by the store catalog. */
export interface Product {
  /** Unique product identifier (UUID). */
  readonly id: string;
  /** Unique URL-friendly slug used for routing and idempotent seeding. */
  readonly slug: string;
  /** Product display name. */
  readonly name: string;
  /** Short specification shown next to the product title. */
  readonly subtitle: string;
  /** Store category the product belongs to. */
  readonly category: ProductCategory;
  /** Full product description. */
  readonly description: string;
  /** Unit price in cents to avoid floating-point rounding issues. */
  readonly priceCents: number;
  /** Average customer rating (0 to 5). */
  readonly rating: number;
  /** Currently available stock count. */
  readonly stock: number;
  /** Public URL of the primary product image. */
  readonly imageUrl: string;
  /** Feature highlights displayed in the detail panel. */
  readonly highlights: readonly ProductHighlight[];
}
