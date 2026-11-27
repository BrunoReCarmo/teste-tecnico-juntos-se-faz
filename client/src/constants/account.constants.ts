import { AccountTab, AvatarColor } from '@/enum';

/** Selectable profile avatar background colors displayed in `/account`. */
export const AVATAR_COLORS: readonly AvatarColor[] = Object.values(AvatarColor);

/** Ordered tabs displayed in the `/account` hub. */
export const ACCOUNT_TABS: readonly AccountTab[] = [
  AccountTab.PROFILE,
  AccountTab.ORDERS,
  AccountTab.SECURITY,
];
