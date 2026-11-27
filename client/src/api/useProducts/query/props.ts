import type { BaseApiRequestOptions } from '@/api/baseApi';
import type { ProductCategory } from '@/enum';

/** Options accepted by the `useProducts` query hook. */
export interface UseProductsOptions {
  /** Selected category used to filter the product catalog. */
  readonly category?: ProductCategory;
  /** Free-text search term matched against name, subtitle, and description. */
  readonly search?: string;
  /** Optional API base URL overriding the default configuration. */
  readonly baseUrl?: string;
}

/** Parameters accepted by the `fetchProducts` HTTP call. */
export interface FetchProductsParams extends BaseApiRequestOptions {
  /** Optional category sent as the `category` query parameter. */
  readonly category?: ProductCategory;
  /** Optional search term sent as the `q` query parameter. */
  readonly search?: string;
}
