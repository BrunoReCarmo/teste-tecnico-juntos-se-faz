export enum PaymentEndpoint {
  TRANSACTIONS = '/transactions',
  CHECKOUT = '/checkout',
}

export enum TransactionStatus {
  APPROVED = 'APPROVED',
  PENDING = 'PENDING',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}
