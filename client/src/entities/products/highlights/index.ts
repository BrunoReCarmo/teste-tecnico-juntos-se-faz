/** Supported icon identifiers for product feature highlights. */
export type ProductHighlightIcon =
  | 'activity'
  | 'moon'
  | 'alarm'
  | 'audio'
  | 'battery'
  | 'spark'
  | 'shield'
  | 'cpu'
  | 'screen'
  | 'camera';

/** Technical highlight displayed in the product detail panel. */
export interface ProductHighlight {
  /** Icon identifier rendered inside the highlight card. */
  readonly icon: ProductHighlightIcon;
  /** Short feature label (e.g. `Chip M3 Pro`, `ANC Adaptativo`). */
  readonly label: string;
}
