import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { bindApiAuth } from '../../lib/api-client';
import { authStorage } from '../../lib/auth-storage';
import type { LoginRequest, UserSummary } from '../../types/auth';
import { authApi } from './auth.api';

type AuthContextValue = {
  user: UserSummary | null;
  accessToken: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginRequest) => Promise<void>;
  logout: () => void;
  refreshAccessToken: () => Promise<string | null>;
  setUser: (user: UserSummary | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<UserSummary | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    authStorage.clear();
  }, []);

  const refreshAccessToken = useCallback(async () => {
    const stored = authStorage.get();
    if (!stored?.refreshToken) return null;

    try {
      const response = await authApi.refresh({ refreshToken: stored.refreshToken });
      setAccessToken(response.data.token);
      authStorage.setRefreshToken(response.data.refreshToken);
      setUser(response.data.user);
      return response.data.token;
    } catch {
      logout();
      return null;
    }
  }, [logout]);

  const login = useCallback(async (payload: LoginRequest) => {
    const response = await authApi.login(payload);
    setAccessToken(response.data.token);
    authStorage.setRefreshToken(response.data.refreshToken);
    setUser(response.data.user);
  }, []);

  useEffect(() => {
    bindApiAuth({
      getAccessToken: () => accessToken,
      refreshAccessToken,
      logout
    });
  }, [accessToken, logout, refreshAccessToken]);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const stored = authStorage.get();
      if (!stored?.refreshToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await authApi.refresh({ refreshToken: stored.refreshToken });
        if (!mounted) return;
        setAccessToken(response.data.token);
        authStorage.setRefreshToken(response.data.refreshToken);
        setUser(response.data.user);
      } catch {
        if (mounted) logout();
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [logout]);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    accessToken,
    loading,
    isAuthenticated: Boolean(user && accessToken),
    login,
    logout,
    refreshAccessToken,
    setUser
  }), [accessToken, loading, login, logout, refreshAccessToken, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return value;
}
