import { OutOfStockError, ProductNotFoundError } from '@/modules/products/domain/errors/product.errors';
import type {
  CartValidationResult,
  ValidateCartItemCommand,
} from '@/modules/products/domain/models/product.model';
import type { ProductRepository } from '@/modules/products/domain/ports/product-repository.port';

export class ValidateCartItemUseCase {
  constructor(private readonly products: ProductRepository) {}

  async execute(command: ValidateCartItemCommand): Promise<CartValidationResult> {
    const product = await this.products.findById(command.productId);
    if (product === null || !product.isActive) {
      throw new ProductNotFoundError();
    }

    if (!product.canFulfill(command.quantity)) {
      throw new OutOfStockError(product.stock);
    }

    return {
      available: true,
      product: product.toPublicModel(),
      requestedQuantity: command.quantity,
      remainingStock: product.stock - command.quantity,
    };
  }
}
