import { useMutation, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { ApiError } from '@/api/baseApi';
import { ProductQueryKeys } from '../queryKeys';
import type {
  ProductDetailResponse,
  ProductsListResponse,
  ValidateCartItemRequest,
  ValidateCartItemResponse,
} from '../props';
import type { UseProductsOptions } from './props';
import { fetchProductDetail, fetchProducts, postValidateCartItem } from './server';

export type { UseProductsOptions } from './props';

/** React Query hook to list and filter store products. */
export function useProducts(options: UseProductsOptions = {}) {
  const { category, search, page, limit, baseUrl } = options;

  const queryKey = useMemo(
    () => ProductQueryKeys.list(category, search, page, limit),
    [category, search, page, limit],
  );

  return useQuery<ProductsListResponse, ApiError>({
    queryKey,
    queryFn: ({ signal }) => fetchProducts({ category, search, page, limit, baseUrl, signal }),
  });
}

/** React Query hook to fetch a single product and its customer reviews by slug or ID. */
export function useProductDetail(idOrSlug: string, baseUrl?: string) {
  const queryKey = useMemo(() => ProductQueryKeys.detail(idOrSlug), [idOrSlug]);

  return useQuery<ProductDetailResponse, ApiError>({
    queryKey,
    queryFn: ({ signal }) => fetchProductDetail(idOrSlug, { baseUrl, signal }),
    enabled: idOrSlug.length > 0,
  });
}

/** React Query mutation hook to validate item stock on the server before adding to cart. */
export function useValidateCartItem(baseUrl?: string) {
  return useMutation<ValidateCartItemResponse, ApiError, ValidateCartItemRequest>({
    mutationKey: ProductQueryKeys.cartValidate(),
    mutationFn: (payload) => postValidateCartItem(payload, { baseUrl }),
  });
}
