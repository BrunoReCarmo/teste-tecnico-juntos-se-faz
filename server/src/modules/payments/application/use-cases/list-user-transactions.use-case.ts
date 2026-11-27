import type { TransactionModel } from '@/modules/payments/domain/models/payment.model';
import type { TransactionRepository } from '@/modules/payments/domain/ports/transaction-repository.port';
import { buildPaginationMeta, type PaginationMeta, type PaginationParams } from '@/shared/pagination/pagination';

export interface ListUserTransactionsOutput {
  readonly transactions: readonly TransactionModel[];
  readonly pagination: PaginationMeta;
}

export class ListUserTransactionsUseCase {
  constructor(private readonly transactions: TransactionRepository) {}

  async execute(userId: string, pagination?: PaginationParams): Promise<ListUserTransactionsOutput> {
    const page = pagination?.page ?? 1;
    const limit = pagination?.limit ?? 10;
    const all = await this.transactions.findByUserId(userId);
    const start = (page - 1) * limit;

    return {
      transactions: all.slice(start, start + limit),
      pagination: buildPaginationMeta(page, limit, all.length),
    };
  }

  findById(id: string, userId: string): Promise<TransactionModel | null> {
    return this.transactions.findById(id, userId);
  }
}
