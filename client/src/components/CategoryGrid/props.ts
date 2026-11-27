import type { ProductCategory } from '@/enum';

/** Props for the `CategoryGrid` category showcase component. */
export interface CategoryGridProps {
  /** Currently active category (optional, highlights the active card). */
  readonly activeCategory?: ProductCategory;
  /** Whether to show the "Show all categories" header link (defaults to `true`). */
  readonly showAllLink?: boolean;
}
