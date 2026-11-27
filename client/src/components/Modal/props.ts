import type { ReactNode } from 'react';

/** Props for the reusable `Modal` dialog component. */
export interface ModalProps {
  /** Whether the modal is currently open. */
  readonly isOpen: boolean;
  /** Callback invoked when closing the modal is requested. */
  readonly onClose: () => void;
  /** Accessible label (`aria-label`) for the dialog element. */
  readonly ariaLabel: string;
  /** Content rendered inside the modal dialog. */
  readonly children: ReactNode;
}
