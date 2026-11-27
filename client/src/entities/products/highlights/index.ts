import type { HighlightIcon } from '@/enum';

export type ProductHighlightIcon = HighlightIcon;

/** Technical highlight displayed in the product detail panel. */
export interface ProductHighlight {
  /** Icon identifier rendered inside the highlight card. */
  readonly icon: HighlightIcon;
  /** Short feature label (e.g. `Chip M3 Pro`, `ANC Adaptativo`). */
  readonly label: string;
}
