export type TransactionStatus = 'APPROVED' | 'PENDING' | 'FAILED' | 'REFUNDED';

export type PaymentMethod = 'PIX' | 'CREDIT_CARD' | 'BOLETO';

export enum PaymentEventType {
  PAYMENT_QUEUED = 'payment.queued',
  PAYMENT_APPROVED = 'payment.approved',
  PAYMENT_FAILED = 'payment.failed',
}

export interface ShippingAddress {
  readonly fullName: string;
  readonly cpf: string;
  readonly cep: string;
  readonly street: string;
  readonly number: string;
  readonly complement?: string;
  readonly neighborhood: string;
  readonly city: string;
  readonly state: string;
}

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
  readonly paymentMethod?: PaymentMethod;
  readonly amountCents: number;
  readonly currency: string;
  readonly items: readonly TransactionItem[];
  readonly failureReason?: string;
  readonly createdAt: string;
}

export interface ChargeInput {
  readonly userId: string;
  readonly amountCents: number;
  readonly currency: string;
  readonly paymentMethod?: PaymentMethod;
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
  readonly paymentMethod: PaymentMethod;
  readonly shipping?: ShippingAddress;
  readonly installments?: number;
  readonly items: readonly CheckoutItemInput[];
}

export interface PaymentJob {
  readonly transactionId: string;
  readonly userId: string;
  readonly amountCents: number;
  readonly currency: string;
  readonly paymentMethod: PaymentMethod;
  readonly items: readonly TransactionItem[];
}
