import type { InputHTMLAttributes } from 'react';

/** Props for the controlled `TextField` input component. */
export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'children'> {
  /** Unique identifier linking the `<label>` and `<input>` elements. */
  readonly id: string;
  /** Visible field label displayed above the input. */
  readonly label: string;
  /** Validation error message displayed below the input when present. */
  readonly error?: string;
}
