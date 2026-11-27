import type { Router } from 'express';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';
import { createProductsRouter } from '@/modules/products/adapters/in/http/product.routes';
import { ProductController } from '@/modules/products/adapters/in/http/product.controller';
import { InMemoryProductRepository } from '@/modules/products/adapters/out/persistence/in-memory-product.repository';
import { InMemoryReviewRepository } from '@/modules/products/adapters/out/persistence/in-memory-review.repository';
import { GetProductDetailUseCase } from '@/modules/products/application/use-cases/get-product-detail.use-case';
import { ListProductsUseCase } from '@/modules/products/application/use-cases/list-products.use-case';
import { ValidateCartItemUseCase } from '@/modules/products/application/use-cases/validate-cart-item.use-case';
import type { ProductRepository } from '@/modules/products/domain/ports/product-repository.port';
import type { ReviewRepository } from '@/modules/products/domain/ports/review-repository.port';

export interface ProductsModuleDependencies {
  readonly productRepository?: ProductRepository;
  readonly reviewRepository?: ReviewRepository;
  readonly tokenService: TokenService;
}

export function createProductsModule(deps: ProductsModuleDependencies): { readonly router: Router } {
  const repository = deps.productRepository ?? new InMemoryProductRepository();
  const reviews = deps.reviewRepository ?? new InMemoryReviewRepository();
  const controller = new ProductController(
    new ListProductsUseCase(repository),
    new GetProductDetailUseCase(repository, reviews),
    new ValidateCartItemUseCase(repository),
  );
  return { router: createProductsRouter(controller, deps.tokenService) };
}
