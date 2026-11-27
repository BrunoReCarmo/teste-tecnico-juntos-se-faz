import type { TransactionModel, TransactionStatus } from '@/modules/payments/domain/models/payment.model';

/** Output port for persisting and querying user payment transactions. */
export interface TransactionRepository {
  save(transaction: TransactionModel): Promise<void>;
  findByUserId(userId: string): Promise<TransactionModel[]>;
  findById(id: string, userId: string): Promise<TransactionModel | null>;
  updateStatus(id: string, status: TransactionStatus, externalRef: string, failureReason?: string): Promise<void>;
}
