import type { TransactionModel } from '@/modules/payments/domain/models/payment.model';
import type { TransactionRepository } from '@/modules/payments/domain/ports/transaction-repository.port';

export class ListUserTransactionsUseCase {
  constructor(private readonly transactions: TransactionRepository) {}

  execute(userId: string): Promise<TransactionModel[]> {
    return this.transactions.findByUserId(userId);
  }
}
