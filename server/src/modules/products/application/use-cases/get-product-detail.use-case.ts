import { ProductNotFoundError } from '@/modules/products/domain/errors/product.errors';
import type { ProductModel } from '@/modules/products/domain/models/product.model';
import type { ProductRepository } from '@/modules/products/domain/ports/product-repository.port';
import type {
  ProductReviewModel,
  ReviewRepository,
} from '@/modules/products/domain/ports/review-repository.port';

export interface ProductDetailResult {
  readonly product: ProductModel;
  readonly reviews: readonly ProductReviewModel[];
}

export class GetProductDetailUseCase {
  constructor(
    private readonly products: ProductRepository,
    private readonly reviews: ReviewRepository,
  ) {}

  async execute(idOrSlug: string): Promise<ProductDetailResult> {
    const product = (await this.products.findBySlug(idOrSlug)) ?? (await this.products.findById(idOrSlug));
    if (product === null || !product.isActive) {
      throw new ProductNotFoundError();
    }

    const reviews = await this.reviews.findByProductId(product.id);
    return { product: product.toPublicModel(), reviews };
  }
}
