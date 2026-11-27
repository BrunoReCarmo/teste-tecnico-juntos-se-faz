import { baseApi, isRecord, type BaseApiRequestOptions } from '@/api/baseApi';
import { ProductCategory, ProductEndpoint } from '@/enum';
import type {
  Product,
  ProductDetailResponse,
  ProductHighlight,
  ProductReview,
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

function isProductReview(value: unknown): value is ProductReview {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.productId === 'string' &&
    typeof value.authorName === 'string' &&
    typeof value.rating === 'number' &&
    typeof value.comment === 'string' &&
    typeof value.createdAt === 'string'
  );
}

export function isProductDetailResponse(value: unknown): value is ProductDetailResponse {
  return (
    isRecord(value) &&
    isProduct(value.product) &&
    Array.isArray(value.reviews) &&
    value.reviews.every(isProductReview)
  );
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
  const { category, search, page, limit, ...options } = params;
  const query = new URLSearchParams();
  if (category !== undefined && category !== ProductCategory.ALL) {
    query.set('category', category);
  }
  if (search !== undefined && search.trim().length > 0) {
    query.set('q', search.trim());
  }
  if (page !== undefined) {
    query.set('page', String(page));
  }
  if (limit !== undefined) {
    query.set('limit', String(limit));
  }
  const suffix = query.toString().length > 0 ? `?${query.toString()}` : '';

  return baseApi.get<ProductsListResponse>(`${ProductEndpoint.PRODUCTS}${suffix}`, {
    ...options,
    validate: isProductsListResponse,
  });
}

/** Fetches a single product and its reviews via `GET /products/:idOrSlug`. */
export function fetchProductDetail(
  idOrSlug: string,
  options: BaseApiRequestOptions = {},
): Promise<ProductDetailResponse> {
  return baseApi.get<ProductDetailResponse>(`${ProductEndpoint.PRODUCTS}/${encodeURIComponent(idOrSlug)}`, {
    ...options,
    validate: isProductDetailResponse,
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
