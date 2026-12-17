import { createContext } from 'react';
import type { User } from '../types';

export type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login(email: string, password: string): Promise<void>;
  register(name: string, email: string, password: string): Promise<void>;
  googleLogin(credential: string): Promise<void>;
  logout(): Promise<void>;
  setMonthlyReportEnabled(enabled: boolean): Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
