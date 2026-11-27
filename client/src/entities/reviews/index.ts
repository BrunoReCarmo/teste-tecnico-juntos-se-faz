/** Customer review associated with a store product. */
export interface ProductReview {
  /** Unique review identifier (UUID). */
  readonly id: string;
  /** Product identifier this review belongs to. */
  readonly productId: string;
  /** Reviewer display name. */
  readonly authorName: string;
  /** Star rating from 1 to 5. */
  readonly rating: number;
  /** Review comment text. */
  readonly comment: string;
  /** ISO-8601 creation timestamp. */
  readonly createdAt: string;
}
