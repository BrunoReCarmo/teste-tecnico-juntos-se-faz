export type TransactionStatus = 'APPROVED' | 'PENDING' | 'FAILED' | 'REFUNDED';

export interface TransactionItem {
  readonly productId: string;
  readonly productName: string;
  readonly quantity: number;
  readonly unitPriceCents: number;
}

/** Public transaction model — never exposes gateway credentials, URLs, or internal provider details. */
export interface TransactionModel {
  readonly id: string;
  readonly userId: string;
  readonly externalRef: string;
  readonly status: TransactionStatus;
  readonly amountCents: number;
  readonly currency: string;
  readonly items: readonly TransactionItem[];
  readonly createdAt: string;
}

export interface ChargeInput {
  readonly userId: string;
  readonly amountCents: number;
  readonly currency: string;
  readonly items: readonly TransactionItem[];
}

export interface ChargeResult {
  readonly externalRef: string;
  readonly status: TransactionStatus;
}

export interface CheckoutItemInput {
  readonly productId: string;
  readonly quantity: number;
}

export interface CheckoutCommand {
  readonly userId: string;
  readonly items: readonly CheckoutItemInput[];
}
