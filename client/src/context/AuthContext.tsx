import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api/client';
import type { User } from '../types';
import { AuthContext } from './auth-context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(
    () => location.pathname !== '/contact',
  );

  const refresh = useCallback(async () => {
    try {
      const response = await api.get<{ user: User }>('/auth/me');
      setUser(response.data.user);
    } catch {
      setUser(null);
    } finally {
      // Async auth bootstrap updates state after the effect has synchronized.
      // oxlint-disable-next-line react/set-state-in-effect
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (location.pathname === '/contact') return;
    // Auth bootstrap is an asynchronous external-system synchronization.
    // oxlint-disable-next-line react/set-state-in-effect
    void refresh();
  }, [location.pathname, refresh]);

  const login = async (email: string, password: string) => {
    const response = await api.post<{ user: User }>('/auth/login', { email, password });
    setUser(response.data.user);
  };

  const register = async (name: string, email: string, password: string) => {
    const response = await api.post<{ user: User }>('/auth/register', {
      name,
      email,
      password,
    });
    setUser(response.data.user);
  };

  const googleLogin = async (credential: string) => {
    const response = await api.post<{ user: User }>('/auth/google', { credential });
    setUser(response.data.user);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
    }
  };

  const setMonthlyReportEnabled = async (enabled: boolean) => {
    const response = await api.patch<{ user: User }>('/auth/monthly-report', {
      enabled,
    });
    setUser(response.data.user);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      googleLogin,
      logout,
      setMonthlyReportEnabled,
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
