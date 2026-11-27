import type { ProductCategory } from '@/enum';

/** React Query key factory for products, product details, and cart validation. */
export const ProductQueryKeys = {
  all: ['products'] as const,
  list: (category?: ProductCategory, search?: string, page = 1, limit = 12) =>
    [...ProductQueryKeys.all, 'list', category ?? 'all', search ?? '', page, limit] as const,
  detail: (idOrSlug: string) => [...ProductQueryKeys.all, 'detail', idOrSlug] as const,
  cartValidate: () => ['cart', 'validate'] as const,
} as const;
