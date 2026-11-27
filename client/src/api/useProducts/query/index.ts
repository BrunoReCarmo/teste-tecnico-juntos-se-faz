import { useMutation, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { ApiError } from '@/api/baseApi';
import { ProductQueryKeys } from '../queryKeys';
import type {
  ProductsListResponse,
  ValidateCartItemRequest,
  ValidateCartItemResponse,
} from '../props';
import type { UseProductsOptions } from './props';
import { fetchProducts, postValidateCartItem } from './server';

export type { UseProductsOptions } from './props';

/** Hook React Query para listar e filtrar os produtos da loja. */
export function useProducts(options: UseProductsOptions = {}) {
  const { category, search, baseUrl } = options;

  const queryKey = useMemo(() => ProductQueryKeys.list(category, search), [category, search]);

  return useQuery<ProductsListResponse, ApiError>({
    queryKey,
    queryFn: ({ signal }) => fetchProducts({ category, search, baseUrl, signal }),
  });
}

/** Hook React Query para validar disponibilidade em estoque no servidor antes de adicionar ao carrinho. */
export function useValidateCartItem(baseUrl?: string) {
  return useMutation<ValidateCartItemResponse, ApiError, ValidateCartItemRequest>({
    mutationKey: ProductQueryKeys.cartValidate(),
    mutationFn: (payload) => postValidateCartItem(payload, { baseUrl }),
  });
}
