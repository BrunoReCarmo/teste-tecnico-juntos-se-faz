import type { PaginationMeta } from '@/api/baseApi';
import type { Transaction } from '@/entities/transactions';
import type { PaymentMethod } from '@/enum';

export type { Transaction, TransactionItem } from '@/entities/transactions';

/** Response envelope for `GET /transactions`. */
export interface TransactionsListResponse {
  /** Authenticated user's payment transactions ordered newest first. */
  readonly transactions: readonly Transaction[];
  /** Optional pagination metadata returned by the server. */
  readonly pagination?: PaginationMeta;
}

/** Shipping address submitted during checkout. */
export interface CheckoutShippingRequest {
  /** Recipient full name. */
  readonly fullName: string;
  /** Brazilian CPF (11 digits). */
  readonly cpf: string;
  /** Postal code (8 digits). */
  readonly cep: string;
  /** Street name. */
  readonly street: string;
  /** Street number. */
  readonly number: string;
  /** Optional apartment or suite complement. */
  readonly complement?: string;
  /** Neighborhood name. */
  readonly neighborhood: string;
  /** City name. */
  readonly city: string;
  /** 2-letter state abbreviation (UF). */
  readonly state: string;
}

/** Credit card details submitted when `paymentMethod` is `CREDIT_CARD`. */
export interface CheckoutCardRequest {
  /** Cardholder name printed on the card. */
  readonly holderName: string;
  /** 16-digit card number. */
  readonly number: string;
  /** Expiration date formatted as `MM/YY`. */
  readonly expiry: string;
  /** 3- or 4-digit security code. */
  readonly cvv: string;
  /** Number of installments (1 to 12). */
  readonly installments: number;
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
  /** Selected payment method (`PIX`, `CREDIT_CARD`, or `BOLETO`). */
  readonly paymentMethod: PaymentMethod;
  /** Delivery address details. */
  readonly shipping?: CheckoutShippingRequest;
  /** Card payload required when paying with `CREDIT_CARD`. */
  readonly card?: CheckoutCardRequest;
}

/** Response envelope for `POST /checkout` (`202 Accepted`) and `GET /transactions/:id`. */
export interface CheckoutResponse {
  /** Created or updated payment transaction record. */
  readonly transaction: Transaction;
  /** Queue dispatch indicator when returned by `POST /checkout`. */
  readonly queueStatus?: string;
}
