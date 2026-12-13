import { createContext } from 'react';
import type { AuthData, AuthUser } from '../types';

export interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuthSession: (authData: AuthData, rememberMe?: boolean) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
