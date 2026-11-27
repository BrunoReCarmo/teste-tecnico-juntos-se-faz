'use client';

import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import {
  clearAccessToken,
  getStoredAvatarColor,
  getStoredUser,
  setAccessToken,
  setStoredAvatarColor,
  setStoredUser,
  subscribeSessionCleared,
} from '@/api/baseApi';
import { LoginQueryKeys, type AuthenticatedUser, type LoginResponse } from '@/api/useLogin';
import { postLogout } from '@/api/useLogout/mutation/server';
import LoginModal from '@/components/LoginModal';
import { AvatarColor, I18nNamespace } from '@/enum';
import type { AuthContextValue } from '@/hooks/useAuth/props';
import { useNotificationService } from '@/hooks/useNotificationService';
import i18n from '@/i18n';
import type { AuthProviderProps } from './props';

export const AuthContext = createContext<AuthContextValue | null>(null);

const getServerUserSnapshot = (): AuthenticatedUser | null => null;
const getServerAvatarColorSnapshot = (): AvatarColor => AvatarColor.YELLOW;

export default function AuthProvider({ children }: AuthProviderProps) {
  const user = useSyncExternalStore(subscribeSessionCleared, getStoredUser, getServerUserSnapshot);
  const avatarColor = useSyncExternalStore(
    subscribeSessionCleared,
    getStoredAvatarColor,
    getServerAvatarColorSnapshot,
  );
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const notifications = useNotificationService();

  const openLoginModal = useCallback(() => setIsLoginModalOpen(true), []);
  const closeLoginModal = useCallback(() => setIsLoginModalOpen(false), []);

  const setAvatarColor = useCallback((color: AvatarColor) => {
    setStoredAvatarColor(color);
  }, []);

  const setSession = useCallback((session: LoginResponse) => {
    setAccessToken(session.accessToken);
    setStoredUser(session.user);
    setIsLoginModalOpen(false);
  }, []);

  const logout = useCallback(async () => {
    try {
      await postLogout();
    } catch {
      // Even if the server call fails, clear the local session.
    } finally {
      clearAccessToken();
      queryClient.removeQueries({ queryKey: LoginQueryKeys.session() });
      notifications.warning({
        title: i18n.t('notifications.logoutTitle', { ns: I18nNamespace.AUTH }),
      });
    }
  }, [notifications, queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      avatarColor,
      setAvatarColor,
      isAuthenticated: user !== null,
      isLoginModalOpen,
      openLoginModal,
      closeLoginModal,
      setSession,
      logout,
    }),
    [user, avatarColor, setAvatarColor, isLoginModalOpen, openLoginModal, closeLoginModal, setSession, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <LoginModal isOpen={isLoginModalOpen} onClose={closeLoginModal} onSuccess={setSession} />
    </AuthContext.Provider>
  );
}
