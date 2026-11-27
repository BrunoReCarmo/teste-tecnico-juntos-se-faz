export type ProductCategory = 'wearables' | 'audio' | 'computers' | 'mobile' | 'accessories';

export type ProductHighlightIcon =
  | 'activity'
  | 'moon'
  | 'alarm'
  | 'audio'
  | 'battery'
  | 'spark'
  | 'shield'
  | 'cpu'
  | 'screen'
  | 'camera';

export interface ProductHighlight {
  readonly icon: ProductHighlightIcon;
  readonly label: string;
}

export interface ProductModel {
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
}

export interface ProductFilter {
  readonly category?: ProductCategory;
  readonly search?: string;
  readonly page?: number;
  readonly limit?: number;
}

export interface ValidateCartItemCommand {
  readonly productId: string;
  readonly quantity: number;
}

export interface CartValidationResult {
  readonly available: true;
  readonly product: ProductModel;
  readonly requestedQuantity: number;
  readonly remainingStock: number;
}
