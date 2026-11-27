/** Props for the `StoreSidebar` navigation rail. */
export interface StoreSidebarProps {
  /** Whether the catalog search input is currently visible. */
  readonly isSearchOpen: boolean;
  /** Toggles visibility of the search input. */
  readonly onToggleSearch: () => void;
  /** Resets active category and search filters back to defaults. */
  readonly onResetFilters: () => void;
}
