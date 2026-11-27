import { randomUUID } from 'node:crypto';
import type {
  CheckoutCommand,
  TransactionItem,
  TransactionModel,
} from '@/modules/payments/domain/models/payment.model';
import type { PaymentQueuePort } from '@/modules/payments/domain/ports/payment-queue.port';
import type { TransactionRepository } from '@/modules/payments/domain/ports/transaction-repository.port';
import { OutOfStockError, ProductNotFoundError } from '@/modules/products/domain/errors/product.errors';
import type { ProductRepository } from '@/modules/products/domain/ports/product-repository.port';

export class CheckoutUseCase {
  constructor(
    private readonly products: ProductRepository,
    private readonly paymentQueue: PaymentQueuePort,
    private readonly transactions: TransactionRepository,
  ) {}

  async execute(command: CheckoutCommand): Promise<TransactionModel> {
    // Batch parallel lookup para minimizar latência (evita N+1).
    const loadedProducts = await Promise.all(
      command.items.map((item) => this.products.findById(item.productId)),
    );

    const resolvedItems: TransactionItem[] = [];
    let amountCents = 0;

    for (let i = 0; i < command.items.length; i += 1) {
      const item = command.items[i];
      const product = loadedProducts[i];
      if (product === null || !product.isActive) {
        throw new ProductNotFoundError();
      }
      if (!product.canFulfill(item.quantity)) {
        throw new OutOfStockError(product.stock);
      }

      const model = product.toPublicModel();
      resolvedItems.push({
        productId: model.id,
        productName: model.name,
        quantity: item.quantity,
        unitPriceCents: model.priceCents,
      });
      amountCents += model.priceCents * item.quantity;
    }

    const transactionId = randomUUID();
    const pendingTransaction: TransactionModel = {
      id: transactionId,
      userId: command.userId,
      externalRef: `PENDING-${transactionId.slice(0, 8).toUpperCase()}`,
      status: 'PENDING',
      paymentMethod: command.paymentMethod,
      amountCents,
      currency: 'BRL',
      items: resolvedItems,
      createdAt: new Date().toISOString(),
    };

    await this.transactions.save(pendingTransaction);

    // Enfileira o pagamento para processamento assíncrono (baixa latência na resposta HTTP).
    await this.paymentQueue.enqueue({
      transactionId,
      userId: command.userId,
      amountCents,
      currency: 'BRL',
      paymentMethod: command.paymentMethod,
      items: resolvedItems,
    });

    return pendingTransaction;
  }
}
