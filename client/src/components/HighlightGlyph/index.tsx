'use client';

import { HighlightIcon } from '@/enum';
import type { HighlightGlyphProps } from './props';
import styles from './styles.module.scss';

/** Renders an SVG glyph matching a `HighlightIcon` enum value. */
export default function HighlightGlyph({ icon, size = 16 }: HighlightGlyphProps) {
  switch (icon) {
    case HighlightIcon.MOON:
      return (
        <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
        </svg>
      );
    case HighlightIcon.BATTERY:
      return (
        <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="2" y="7" width="18" height="10" rx="2" />
          <path d="M22 11v2" />
        </svg>
      );
    case HighlightIcon.CPU:
      return (
        <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
        </svg>
      );
    case HighlightIcon.AUDIO:
      return (
        <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 14v-2a8 8 0 0116 0v2" />
          <rect x="2" y="14" width="4" height="6" rx="1" />
          <rect x="18" y="14" width="4" height="6" rx="1" />
        </svg>
      );
    case HighlightIcon.SHIELD:
      return (
        <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
        </svg>
      );
    case HighlightIcon.CAMERA:
      return (
        <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 7h4l2-2h4l2 2h4v12H4V7z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
      );
    case HighlightIcon.SCREEN:
      return (
        <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="2" y="4" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 18v3" />
        </svg>
      );
    case HighlightIcon.ACTIVITY:
      return (
        <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M22 12h-4l-3 7-6-14-3 7H2" />
        </svg>
      );
    case HighlightIcon.ALARM:
      return (
        <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="13" r="8" />
          <path d="M12 9v4l2.5 1.5M5 3L2 6M22 6l-3-3" />
        </svg>
      );
    case HighlightIcon.SPARK:
    default:
      return (
        <svg className={styles.glyph} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
  }
}
