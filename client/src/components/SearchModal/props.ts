/** Props for the global `SearchModal` spotlight search dialog. */
export interface SearchModalProps {
  /** Whether the search modal is currently open. */
  readonly isOpen: boolean;
  /** Callback invoked when closing the search modal is requested. */
  readonly onClose: () => void;
}
