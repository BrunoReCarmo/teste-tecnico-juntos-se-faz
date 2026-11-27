import { randomUUID } from 'node:crypto';
import type {
  CheckoutCommand,
  TransactionItem,
  TransactionModel,
} from '@/modules/payments/domain/models/payment.model';
import type { PaymentGatewayPort } from '@/modules/payments/domain/ports/payment-gateway.port';
import type { TransactionRepository } from '@/modules/payments/domain/ports/transaction-repository.port';
import { OutOfStockError, ProductNotFoundError } from '@/modules/products/domain/errors/product.errors';
import type { ProductRepository } from '@/modules/products/domain/ports/product-repository.port';

export class CheckoutUseCase {
  constructor(
    private readonly products: ProductRepository,
    private readonly gateway: PaymentGatewayPort,
    private readonly transactions: TransactionRepository,
  ) {}

  async execute(command: CheckoutCommand): Promise<TransactionModel> {
    const resolvedItems: TransactionItem[] = [];
    let amountCents = 0;

    for (const item of command.items) {
      const product = await this.products.findById(item.productId);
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

    const charge = await this.gateway.charge({
      userId: command.userId,
      amountCents,
      currency: 'BRL',
      items: resolvedItems,
    });

    const transaction: TransactionModel = {
      id: randomUUID(),
      userId: command.userId,
      externalRef: charge.externalRef,
      status: charge.status,
      amountCents,
      currency: 'BRL',
      items: resolvedItems,
      createdAt: new Date().toISOString(),
    };

    await this.transactions.save(transaction);
    return transaction;
  }
}
