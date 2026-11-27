import type { ProductFilter, ProductModel } from '@/modules/products/domain/models/product.model';
import type { ProductRepository } from '@/modules/products/domain/ports/product-repository.port';

export class ListProductsUseCase {
  constructor(private readonly products: ProductRepository) {}

  async execute(filter?: ProductFilter): Promise<ProductModel[]> {
    const items = await this.products.findAll(filter);
    return items.filter((item) => item.isActive).map((item) => item.toPublicModel());
  }
}
