import type { ProductFilter, ProductModel } from '@/modules/products/domain/models/product.model';
import type { ProductRepository } from '@/modules/products/domain/ports/product-repository.port';
import { buildPaginationMeta, type PaginationMeta } from '@/shared/pagination/pagination';

export interface ListProductsOutput {
  readonly products: readonly ProductModel[];
  readonly pagination: PaginationMeta;
}

interface CacheEntry {
  readonly expiresAt: number;
  readonly data: ListProductsOutput;
}

const DEFAULT_CACHE_TTL_MS = 15_000;

export class ListProductsUseCase {
  private readonly cache = new Map<string, CacheEntry>();

  constructor(
    private readonly products: ProductRepository,
    private readonly cacheTtlMs: number = DEFAULT_CACHE_TTL_MS,
  ) {}

  async execute(filter?: ProductFilter): Promise<ListProductsOutput> {
    const page = filter?.page ?? 1;
    const limit = filter?.limit ?? 12;
    const cacheKey = `${filter?.category ?? 'all'}::${(filter?.search ?? '').trim().toLowerCase()}::${page}::${limit}`;

    const cached = this.cache.get(cacheKey);
    if (cached !== undefined && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    const allActive = (await this.products.findAll(filter)).filter((item) => item.isActive);
    const total = allActive.length;
    const start = (page - 1) * limit;
    const pageItems = allActive.slice(start, start + limit).map((item) => item.toPublicModel());

    const output: ListProductsOutput = {
      products: pageItems,
      pagination: buildPaginationMeta(page, limit, total),
    };

    if (this.cacheTtlMs > 0) {
      this.cache.set(cacheKey, { expiresAt: Date.now() + this.cacheTtlMs, data: output });
    }

    return output;
  }
}
