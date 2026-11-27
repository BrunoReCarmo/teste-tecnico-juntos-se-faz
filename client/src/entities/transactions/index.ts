import type { TransactionStatus } from '@/enum';

/** Line item recorded inside a completed transaction. */
export interface TransactionItem {
  /** Purchased product identifier. */
  readonly productId: string;
  /** Product display name at the time of purchase. */
  readonly productName: string;
  /** Purchased quantity. */
  readonly quantity: number;
  /** Unit price in cents at the time of purchase. */
  readonly unitPriceCents: number;
}

/** Payment transaction entity displayed in the user's account history. */
export interface Transaction {
  /** Unique transaction identifier (UUID). */
  readonly id: string;
  /** Owner user identifier. */
  readonly userId: string;
  /** Sanitized external transaction reference code. */
  readonly externalRef: string;
  /** Current payment status (`APPROVED`, `PENDING`, `FAILED`, `REFUNDED`). */
  readonly status: TransactionStatus;
  /** Total charged amount in cents. */
  readonly amountCents: number;
  /** Currency code (e.g. `BRL`). */
  readonly currency: string;
  /** Purchased items included in the transaction. */
  readonly items: readonly TransactionItem[];
  /** Optional human-readable reason populated when `status` is `FAILED`. */
  readonly failureReason?: string;
  /** ISO-8601 creation timestamp. */
  readonly createdAt: string;
}
