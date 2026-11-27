/** Single navigation entry rendered inside `Breadcrumb`. */
export interface BreadcrumbItem {
  /** Visible label for the breadcrumb item. */
  readonly label: string;
  /** Optional target route; omit for the current active page. */
  readonly href?: string;
}

/** Props for the reusable `Breadcrumb` navigation component. */
export interface BreadcrumbProps {
  /** Ordered list of breadcrumb entries from root to current page. */
  readonly items: readonly BreadcrumbItem[];
}
