import { ProductCategory } from '@/enum';

/** Complete ordered list of storefront categories (including `ALL`). */
export const CATEGORY_LIST: readonly ProductCategory[] = [
  ProductCategory.ALL,
  ProductCategory.WEARABLES,
  ProductCategory.AUDIO,
  ProductCategory.COMPUTERS,
  ProductCategory.MOBILE,
  ProductCategory.ACCESSORIES,
];

/** Browsable product categories excluding the `ALL` catch-all option. */
export const QUICK_CATEGORIES: readonly ProductCategory[] = [
  ProductCategory.WEARABLES,
  ProductCategory.AUDIO,
  ProductCategory.COMPUTERS,
  ProductCategory.MOBILE,
  ProductCategory.ACCESSORIES,
];

/** String list of valid `ProductCategory` values for URL parameter validation. */
export const VALID_CATEGORIES: readonly string[] = Object.values(ProductCategory);

/** Visual angle presets rendered in the product detail image gallery. */
export const PRODUCT_GALLERY_ANGLES = [
  { id: 'front', style: { transform: 'scale(1)' } },
  { id: 'zoom', style: { transform: 'scale(1.12)' } },
  { id: 'soft', style: { transform: 'scale(1.05)', filter: 'contrast(1.06)' } },
  { id: 'studio', style: { transform: 'scale(1.08)', filter: 'brightness(1.05)' } },
] as const;

/** Default number of products per page on the main catalog grid. */
export const CATALOG_PAGE_SIZE = 6;

/** Default number of transactions per page in the account history. */
export const TRANSACTIONS_PAGE_SIZE = 5;
