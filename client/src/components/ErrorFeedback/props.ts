/** Props for the reusable ErrorFeedback state and HTTP error page component. */
export interface ErrorFeedbackProps {
  /** Optional HTTP status code badge (e.g. `400`, `404`, `500`). */
  readonly statusCode?: number | null;
  /** Primary error headline shown to the user. */
  readonly title: string;
  /** Helpful explanation or recovery guidance. */
  readonly description?: string;
  /** Optional retry handler (e.g. React Query `refetch` or Next.js `reset`). */
  readonly onRetry?: () => void;
  /** Custom label for the retry button. */
  readonly retryLabel?: string;
  /** Optional navigation link (e.g. `'/'`). */
  readonly backHref?: string;
  /** Custom label for the navigation link. */
  readonly backLabel?: string;
  /** Expands vertically when rendered as a dedicated HTTP error route. */
  readonly fullPage?: boolean;
}
