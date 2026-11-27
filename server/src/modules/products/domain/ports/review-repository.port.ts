export interface ProductReviewModel {
  readonly id: string;
  readonly productId: string;
  readonly authorName: string;
  readonly rating: number;
  readonly comment: string;
  readonly createdAt: string;
}

export interface ReviewRepository {
  findByProductId(productId: string): Promise<ProductReviewModel[]>;
}
