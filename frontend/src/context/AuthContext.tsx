import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { AUTH_TOKEN_KEY, AUTH_USER_KEY } from '../api/axios';
import type { AuthData, AuthUser } from '../types';
import { AuthContext } from './auth-context';

interface StoredAuthSession {
  user: AuthUser | null;
  token: string | null;
}

const isValidAuthUser = (value: unknown): value is AuthUser => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.email === 'string' &&
    (candidate.role === 'user' || candidate.role === 'admin')
  );
};

const readStoredSession = (): StoredAuthSession => {
  if (typeof window === 'undefined') {
    return { user: null, token: null };
  }

  try {
    const storages = [window.localStorage, window.sessionStorage];
    for (const storage of storages) {
      const token = storage.getItem(AUTH_TOKEN_KEY);
      const rawUser = storage.getItem(AUTH_USER_KEY);
      if (!token || token.trim().length === 0 || !rawUser) {
        continue;
      }

      const parsedUser: unknown = JSON.parse(rawUser);
      if (isValidAuthUser(parsedUser)) {
        return { token: token.trim(), user: parsedUser };
      }
    }
  } catch {
    return { user: null, token: null };
  }

  return { user: null, token: null };
};

const clearAuthStorage = (): void => {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    window.localStorage.removeItem(AUTH_USER_KEY);
    window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    window.sessionStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredAuthSession>(() =>
    readStoredSession()
  );

  const setAuthSession = useCallback(
    (authData: AuthData, rememberMe = true) => {
      clearAuthStorage();
      if (typeof window !== 'undefined') {
        try {
          const targetStorage = rememberMe
            ? window.localStorage
            : window.sessionStorage;
          targetStorage.setItem(AUTH_TOKEN_KEY, authData.token);
          targetStorage.setItem(AUTH_USER_KEY, JSON.stringify(authData.user));
        } catch {
          // Keep in-memory auth state if storage is unavailable.
        }
      }
      setSession({ token: authData.token, user: authData.user });
    },
    []
  );

  const logout = useCallback(() => {
    clearAuthStorage();
    setSession({ token: null, user: null });
  }, []);

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.token && session.user),
      setAuthSession,
      logout,
    }),
    [session, setAuthSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
