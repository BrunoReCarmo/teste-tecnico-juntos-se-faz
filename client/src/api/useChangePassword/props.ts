/** Request body sent to `PATCH /auth/password`. */
export interface ChangePasswordRequest {
  /** User's current account password for verification. */
  readonly currentPassword: string;
  /** Desired new password (6 to 72 characters). */
  readonly newPassword: string;
}

/** Response body returned by `PATCH /auth/password`. */
export interface ChangePasswordResponse {
  /** Localized confirmation message from the server. */
  readonly message: string;
}
