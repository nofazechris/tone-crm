'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, SESSION_DURATION_MS, type Users } from './spala';

interface AuthState {
  user: Users | null;
  loading: boolean;
  /** Absolute logout time (ms since epoch) for the active session, or null. */
  expiresAt: number | null;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  signup: (name: string, email: string, password: string, remember?: boolean) => Promise<void>;
  logout: () => void;
  /** Reset the 8h session window (used by the "Stay signed in" prompt). */
  staySignedIn: () => void;
  refresh: () => Promise<void>;
  setUser: (u: Users) => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Users | null>(null);
  const [loading, setLoading] = useState(true);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);

  const logout = useCallback(() => {
    api.clearSession();
    setUser(null);
    setExpiresAt(null);
  }, []);

  const refresh = useCallback(async () => {
    if (!api.getToken()) {
      setUser(null);
      setExpiresAt(null);
      setLoading(false);
      return;
    }
    // Enforce the absolute session lifetime before trusting a stored token.
    const exp = api.getSessionExpiry();
    if (exp != null && Date.now() >= exp) {
      api.clearSession();
      setUser(null);
      setExpiresAt(null);
      setLoading(false);
      return;
    }
    try {
      const me = await api.getMe();
      setUser(me);
      setExpiresAt(exp);
    } catch {
      api.clearSession();
      setUser(null);
      setExpiresAt(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // End the session automatically if any authenticated request is rejected.
  useEffect(() => {
    api.onUnauthorized = () => logout();
    return () => { api.onUnauthorized = undefined; };
  }, [logout]);

  const login = useCallback(async (email: string, password: string, remember = true) => {
    const res = await api.login({ email, password });
    const exp = Date.now() + SESSION_DURATION_MS;
    api.setSession(res.token, remember, exp);
    setUser(res.user);
    setExpiresAt(exp);
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string, remember = true) => {
    const res = await api.signup({ name, email, password });
    const exp = Date.now() + SESSION_DURATION_MS;
    api.setSession(res.token, remember, exp);
    setUser(res.user);
    setExpiresAt(exp);
  }, []);

  const staySignedIn = useCallback(() => {
    setExpiresAt(api.extendSession());
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, expiresAt, login, signup, logout, staySignedIn, refresh, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
