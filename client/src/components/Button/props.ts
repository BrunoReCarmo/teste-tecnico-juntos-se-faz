import type { ButtonHTMLAttributes } from 'react';

/** Props for the `Button` component. */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Shows the loading state and disables the button. */
  readonly loading?: boolean;
  /** Label displayed while `loading` is true (defaults to i18n `loading`). */
  readonly loadingLabel?: string;
}
