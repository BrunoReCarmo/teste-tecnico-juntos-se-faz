/** Context value exposed by `useSearch`. */
export interface SearchContextValue {
  /** Whether the global spotlight search overlay is currently open. */
  readonly isOpen: boolean;
  /** Opens the global search overlay. */
  readonly openSearch: () => void;
  /** Closes the global search overlay. */
  readonly closeSearch: () => void;
  /** Toggles the global search overlay. */
  readonly toggleSearch: () => void;
}
