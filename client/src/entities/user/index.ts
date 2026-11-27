/** Public representation (without sensitive fields) of an authenticated user. */
export interface AuthenticatedUser {
  /** Unique user identifier (UUID). */
  readonly id: string;
  /** Full display name shown in the UI. */
  readonly name: string;
  /** Normalized email address. */
  readonly email: string;
}
