/** Props for the reusable `Pagination` navigation bar component. */
export interface PaginationProps {
  /** Current 1-based active page. */
  readonly page: number;
  /** Total number of available pages. */
  readonly totalPages: number;
  /** Callback invoked when the user selects another page. */
  readonly onPageChange: (page: number) => void;
}
