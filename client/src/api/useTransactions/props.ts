import type { Transaction } from '@/entities/transactions';

export type { Transaction, TransactionItem } from '@/entities/transactions';

/** Response envelope for `GET /transactions`. */
export interface TransactionsListResponse {
  /** Authenticated user's payment transactions ordered newest first. */
  readonly transactions: readonly Transaction[];
}

/** Single item sent in a checkout request. */
export interface CheckoutItemRequest {
  /** Product identifier. */
  readonly productId: string;
  /** Desired quantity. */
  readonly quantity: number;
}

/** Request payload sent to `POST /checkout`. */
export interface CheckoutRequest {
  /** List of cart items to charge. */
  readonly items: readonly CheckoutItemRequest[];
}

/** Response envelope for `POST /checkout`. */
export interface CheckoutResponse {
  /** Created payment transaction receipt. */
  readonly transaction: Transaction;
}
