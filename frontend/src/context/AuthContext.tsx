import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { unauthenticatedPost } from '../api/client';

interface JwtPayload {
  exp?: number;
  [key: string]: unknown;
}

interface AuthContextValue {
  accessToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (data: RegisterInput) => Promise<{ ok: boolean; error?: string; fieldErrors?: Record<string, string[]> }>;
  logout: () => void;
}

interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

interface Tokens {
  access: string;
  refresh?: string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function decodeJwt(token: string): JwtPayload | null {
  try {
    const [, payload] = token.split('.');
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join(''),
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function isTokenExpired(token: string | null): boolean {
  if (!token) return true;
  const payload = decodeJwt(token);
  if (!payload?.exp) return true;
  const nowSeconds = Date.now() / 1000;
  // Small safety margin to avoid using tokens about to expire
  return payload.exp < nowSeconds + 30;
}

function loadStoredTokens(): Tokens | null {
  const access = localStorage.getItem('ft_access_token');
  const refresh = localStorage.getItem('ft_refresh_token') ?? undefined;
  if (!access) return null;
  return { access, refresh };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = loadStoredTokens();
    if (stored && !isTokenExpired(stored.access)) {
      setAccessToken(stored.access);
    } else {
      localStorage.removeItem('ft_access_token');
      localStorage.removeItem('ft_refresh_token');
      localStorage.removeItem('ft_username');
    }
    setLoading(false);
  }, []);

  const persistTokens = (tokens: Tokens, username: string) => {
    localStorage.setItem('ft_access_token', tokens.access);
    if (tokens.refresh) {
      localStorage.setItem('ft_refresh_token', tokens.refresh);
    }
    localStorage.setItem('ft_username', username);
    setAccessToken(tokens.access);
  };

  const login = async (username: string, password: string) => {
    const { data, error } = await unauthenticatedPost<{ access: string; refresh?: string }>('/token/', {
      username,
      password,
    });

    if (error || !data?.access) {
      return {
        ok: false,
        error: error?.message ?? 'Unable to sign in. Please try again.',
      };
    }

    persistTokens({ access: data.access, refresh: data.refresh }, username);

    return { ok: true };
  };

  const register = async (data: RegisterInput) => {
    const { error } = await unauthenticatedPost<unknown>('/register/', data);
    if (error) {
      return {
        ok: false,
        error: error.message,
        fieldErrors: error.fieldErrors,
      };
    }
    return { ok: true };
  };

  const logout = () => {
    localStorage.removeItem('ft_access_token');
    localStorage.removeItem('ft_refresh_token');
    localStorage.removeItem('ft_username');
    setAccessToken(null);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      accessToken,
      isAuthenticated: !!accessToken && !isTokenExpired(accessToken),
      loading,
      login,
      register,
      logout,
    }),
    [accessToken, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

