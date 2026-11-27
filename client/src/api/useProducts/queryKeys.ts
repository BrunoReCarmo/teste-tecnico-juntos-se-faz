import type { ProductCategory } from '@/enum';

export const ProductQueryKeys = {
  all: ['products'] as const,
  list: (category?: ProductCategory, search?: string) =>
    [...ProductQueryKeys.all, 'list', category ?? 'all', search ?? ''] as const,
  cartValidate: () => ['cart', 'validate'] as const,
} as const;
