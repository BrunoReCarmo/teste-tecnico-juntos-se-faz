import type { ReactNode } from 'react';

/** Width presets for the reusable `Modal` dialog. */
export type ModalSize = 'sm' | 'md' | 'lg';

/** Props for the reusable `Modal` dialog / mobile bottom-sheet component. */
export interface ModalProps {
  /** Whether the modal is currently open. */
  readonly isOpen: boolean;
  /** Callback invoked when closing the modal is requested. */
  readonly onClose: () => void;
  /** Accessible label (`aria-label`) for the dialog element. */
  readonly ariaLabel: string;
  /** Optional header title rendered inside the unified modal header bar. */
  readonly title?: ReactNode;
  /** Optional badge or metadata rendered alongside the header title. */
  readonly headerExtra?: ReactNode;
  /** Hides the default header bar (useful for custom headers like command palettes). */
  readonly hideHeader?: boolean;
  /** Dialog width preset on desktop viewports. Defaults to `'sm'` (`440px`). */
  readonly size?: ModalSize;
  /** Transforms into an expandable bottom sheet on mobile viewports. Defaults to `true`. */
  readonly mobileSheet?: boolean;
  /** Optional extra class applied to the dialog container. */
  readonly className?: string;
  /** Content rendered inside the modal body. */
  readonly children: ReactNode;
}
