/** Props for the base shimmer Skeleton block. */
export interface SkeletonProps {
  /** CSS width (e.g. `'100%'`, `'140px'`). */
  readonly width?: string;
  /** CSS height (e.g. `'16px'`, `'180px'`). */
  readonly height?: string;
  /** Optional border-radius override. */
  readonly radius?: string;
  /** Additional className for layout positioning. */
  readonly className?: string;
}

/** Props for the product catalog skeleton grid. */
export interface ProductCardSkeletonGridProps {
  /** Number of placeholder product cards to render. Defaults to `6`. */
  readonly count?: number;
}

/** Props for the account transaction history skeleton list. */
export interface TransactionSkeletonListProps {
  /** Number of placeholder transaction items to render. Defaults to `3`. */
  readonly count?: number;
}
