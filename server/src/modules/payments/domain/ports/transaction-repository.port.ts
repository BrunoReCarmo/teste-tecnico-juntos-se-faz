import type { TransactionModel } from '@/modules/payments/domain/models/payment.model';

/** Output port for persisting and querying user payment transactions. */
export interface TransactionRepository {
  save(transaction: TransactionModel): Promise<void>;
  findByUserId(userId: string): Promise<TransactionModel[]>;
}
