import type { Product } from '@/modules/products/domain/entities/product.entity';
import type { ProductFilter } from '@/modules/products/domain/models/product.model';

export interface ProductRepository {
  findAll(filter?: ProductFilter): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  findBySlug(slug: string): Promise<Product | null>;
}
