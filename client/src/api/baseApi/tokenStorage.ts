import type { AuthenticatedUser } from '@/entities/user';
import { AvatarColor, StorageKey } from '@/enum';

type SessionListener = () => void;

let memoryAccessToken: string | null = null;
let memoryUser: AuthenticatedUser | null = null;
let userLoaded = false;
let memoryAvatarColor: AvatarColor | null = null;

const listeners = new Set<SessionListener>();

function emitChange(): void {
  listeners.forEach((listener) => listener());
}

function getStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function parseUser(raw: string | null): AuthenticatedUser | null {
  if (raw === null) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'id' in parsed &&
      'name' in parsed &&
      'email' in parsed &&
      typeof parsed.id === 'string' &&
      typeof parsed.name === 'string' &&
      typeof parsed.email === 'string'
    ) {
      return { id: parsed.id, name: parsed.name, email: parsed.email };
    }
    return null;
  } catch {
    return null;
  }
}

export function getAccessToken(): string | null {
  if (memoryAccessToken !== null) {
    return memoryAccessToken;
  }
  const stored = getStorage()?.getItem(StorageKey.ACCESS_TOKEN) ?? null;
  memoryAccessToken = stored;
  return stored;
}

export function setAccessToken(token: string): void {
  memoryAccessToken = token;
  getStorage()?.setItem(StorageKey.ACCESS_TOKEN, token);
}

export function getStoredUser(): AuthenticatedUser | null {
  if (!userLoaded) {
    userLoaded = true;
    memoryUser = parseUser(getStorage()?.getItem(StorageKey.USER) ?? null);
  }
  return memoryUser;
}

export function setStoredUser(user: AuthenticatedUser): void {
  userLoaded = true;
  memoryUser = user;
  getStorage()?.setItem(StorageKey.USER, JSON.stringify(user));
  emitChange();
}

export function clearAccessToken(): void {
  memoryAccessToken = null;
  memoryUser = null;
  userLoaded = true;
  getStorage()?.removeItem(StorageKey.ACCESS_TOKEN);
  getStorage()?.removeItem(StorageKey.USER);
  emitChange();
}

export function getStoredAvatarColor(): AvatarColor {
  if (memoryAvatarColor !== null) {
    return memoryAvatarColor;
  }
  const raw = getStorage()?.getItem(StorageKey.AVATAR_COLOR);
  const valid = Object.values(AvatarColor).find((color) => color === raw);
  memoryAvatarColor = valid ?? AvatarColor.YELLOW;
  return memoryAvatarColor;
}

export function setStoredAvatarColor(color: AvatarColor): void {
  memoryAvatarColor = color;
  getStorage()?.setItem(StorageKey.AVATAR_COLOR, color);
  emitChange();
}

export function subscribeSessionCleared(listener: SessionListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
