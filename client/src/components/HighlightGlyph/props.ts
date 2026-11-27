import type { HighlightIcon } from '@/enum';

/** Props for the `HighlightGlyph` icon component. */
export interface HighlightGlyphProps {
  /** Highlight icon identifier to render. */
  readonly icon: HighlightIcon;
  /** Icon width and height in pixels (defaults to `16`). */
  readonly size?: number;
}
