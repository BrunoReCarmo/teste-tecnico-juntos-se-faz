import { baseApi, isRecord, type BaseApiRequestOptions } from '@/api/baseApi';
import { PaymentEndpoint } from '@/enum';
import type {
  CheckoutRequest,
  CheckoutResponse,
  Transaction,
  TransactionItem,
  TransactionsListResponse,
} from '../props';

function isTransactionItem(value: unknown): value is TransactionItem {
  return (
    isRecord(value) &&
    typeof value.productId === 'string' &&
    typeof value.productName === 'string' &&
    typeof value.quantity === 'number' &&
    typeof value.unitPriceCents === 'number'
  );
}

export function isTransaction(value: unknown): value is Transaction {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.userId === 'string' &&
    typeof value.externalRef === 'string' &&
    typeof value.status === 'string' &&
    typeof value.amountCents === 'number' &&
    typeof value.currency === 'string' &&
    Array.isArray(value.items) &&
    value.items.every(isTransactionItem) &&
    typeof value.createdAt === 'string'
  );
}

export function isTransactionsListResponse(value: unknown): value is TransactionsListResponse {
  return isRecord(value) && Array.isArray(value.transactions) && value.transactions.every(isTransaction);
}

export function isCheckoutResponse(value: unknown): value is CheckoutResponse {
  return isRecord(value) && isTransaction(value.transaction);
}

/** Fetches the authenticated user's paginated transaction history via `GET /transactions`. */
export function fetchTransactions(
  page = 1,
  limit = 5,
  options: BaseApiRequestOptions = {},
): Promise<TransactionsListResponse> {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  return baseApi.get<TransactionsListResponse>(`${PaymentEndpoint.TRANSACTIONS}?${query.toString()}`, {
    ...options,
    validate: isTransactionsListResponse,
  });
}

/** Fetches a single transaction by ID via `GET /transactions/:id` for async payment status polling. */
export function fetchTransactionById(
  id: string,
  options: BaseApiRequestOptions = {},
): Promise<CheckoutResponse> {
  return baseApi.get<CheckoutResponse>(`${PaymentEndpoint.TRANSACTIONS}/${encodeURIComponent(id)}`, {
    ...options,
    validate: isCheckoutResponse,
  });
}

/** Submits a checkout order via `POST /checkout` (`202 Accepted` async queue). */
export function postCheckout(
  payload: CheckoutRequest,
  options: BaseApiRequestOptions = {},
): Promise<CheckoutResponse> {
  return baseApi.post<CheckoutResponse, CheckoutRequest>(PaymentEndpoint.CHECKOUT, payload, {
    ...options,
    validate: isCheckoutResponse,
  });
}
