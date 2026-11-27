import type { AvatarColor } from '@/enum';

/** Supported display sizes for `UserAvatar`. */
export type UserAvatarSize = 'sm' | 'md' | 'lg';

/** Props for the `UserAvatar` initial-letter badge component. */
export interface UserAvatarProps {
  /** User display name whose first letter is rendered inside the avatar. */
  readonly name: string;
  /** Selected background color for the avatar circle. */
  readonly color: AvatarColor;
  /** Visual diameter preset (`sm`, `md`, or `lg`). */
  readonly size?: UserAvatarSize;
}
