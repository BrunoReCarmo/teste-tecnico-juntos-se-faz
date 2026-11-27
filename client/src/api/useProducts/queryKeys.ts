import type { ProductCategory } from '@/enum';

/** React Query key factory for products, product details, and cart validation. */
export const ProductQueryKeys = {
  all: ['products'] as const,
  list: (category?: ProductCategory, search?: string) =>
    [...ProductQueryKeys.all, 'list', category ?? 'all', search ?? ''] as const,
  detail: (idOrSlug: string) => [...ProductQueryKeys.all, 'detail', idOrSlug] as const,
  cartValidate: () => ['cart', 'validate'] as const,
} as const;
