import type {
  ProductCategory,
  ProductHighlight,
  ProductModel,
} from '@/modules/products/domain/models/product.model';

export interface ProductSnapshot {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly subtitle: string;
  readonly category: ProductCategory;
  readonly description: string;
  readonly priceCents: number;
  readonly rating: number;
  readonly stock: number;
  readonly imageUrl: string;
  readonly highlights: readonly ProductHighlight[];
  readonly isActive: boolean;
}

export class Product {
  private constructor(private readonly props: ProductSnapshot) {}

  static restore(snapshot: ProductSnapshot): Product {
    return new Product(snapshot);
  }

  get id(): string {
    return this.props.id;
  }

  get slug(): string {
    return this.props.slug;
  }

  get name(): string {
    return this.props.name;
  }

  get category(): ProductCategory {
    return this.props.category;
  }

  get stock(): number {
    return this.props.stock;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  canFulfill(quantity: number): boolean {
    return this.props.isActive && quantity > 0 && this.props.stock >= quantity;
  }

  toPublicModel(): ProductModel {
    return {
      id: this.props.id,
      slug: this.props.slug,
      name: this.props.name,
      subtitle: this.props.subtitle,
      category: this.props.category,
      description: this.props.description,
      priceCents: this.props.priceCents,
      rating: this.props.rating,
      stock: this.props.stock,
      imageUrl: this.props.imageUrl,
      highlights: this.props.highlights,
    };
  }
}
