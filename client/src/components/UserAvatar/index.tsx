'use client';

import { AvatarColor } from '@/enum';
import type { UserAvatarProps } from './props';
import styles from './styles.module.scss';

export default function UserAvatar({ name, color, size = 'sm' }: UserAvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  const textColor = color === AvatarColor.YELLOW ? '#18191c' : '#ffffff';

  return (
    <span
      className={[styles.avatar, styles[size]].join(' ')}
      style={{ backgroundColor: color, color: textColor }}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
