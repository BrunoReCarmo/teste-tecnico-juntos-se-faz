import { baseApi, isRecord, type BaseApiRequestOptions } from '@/api/baseApi';
import { ProductCategory, ProductEndpoint } from '@/enum';
import type {
  Product,
  ProductHighlight,
  ProductsListResponse,
  ValidateCartItemRequest,
  ValidateCartItemResponse,
} from '../props';
import type { FetchProductsParams } from './props';

function isHighlight(value: unknown): value is ProductHighlight {
  return isRecord(value) && typeof value.icon === 'string' && typeof value.label === 'string';
}

export function isProduct(value: unknown): value is Product {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.slug === 'string' &&
    typeof value.name === 'string' &&
    typeof value.subtitle === 'string' &&
    typeof value.category === 'string' &&
    typeof value.description === 'string' &&
    typeof value.priceCents === 'number' &&
    typeof value.rating === 'number' &&
    typeof value.stock === 'number' &&
    typeof value.imageUrl === 'string' &&
    Array.isArray(value.highlights) &&
    value.highlights.every(isHighlight)
  );
}

export function isProductsListResponse(value: unknown): value is ProductsListResponse {
  return isRecord(value) && Array.isArray(value.products) && value.products.every(isProduct);
}

export function isValidateCartItemResponse(value: unknown): value is ValidateCartItemResponse {
  return (
    isRecord(value) &&
    value.available === true &&
    isProduct(value.product) &&
    typeof value.requestedQuantity === 'number' &&
    typeof value.remainingStock === 'number'
  );
}

/** Consulta o catálogo de produtos no servidor via `GET /products`. */
export function fetchProducts(params: FetchProductsParams = {}): Promise<ProductsListResponse> {
  const { category, search, ...options } = params;
  const query = new URLSearchParams();
  if (category !== undefined && category !== ProductCategory.ALL) {
    query.set('category', category);
  }
  if (search !== undefined && search.trim().length > 0) {
    query.set('q', search.trim());
  }
  const suffix = query.toString().length > 0 ? `?${query.toString()}` : '';

  return baseApi.get<ProductsListResponse>(`${ProductEndpoint.PRODUCTS}${suffix}`, {
    ...options,
    validate: isProductsListResponse,
  });
}

export function postValidateCartItem(
  payload: ValidateCartItemRequest,
  options: BaseApiRequestOptions = {},
): Promise<ValidateCartItemResponse> {
  return baseApi.post<ValidateCartItemResponse, ValidateCartItemRequest>(
    ProductEndpoint.CART_VALIDATE,
    payload,
    {
      ...options,
      validate: isValidateCartItemResponse,
    },
  );
}
