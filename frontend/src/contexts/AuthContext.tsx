import { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../api/client';

import type { ReactNode } from 'react';
import type { User } from '../types/api';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!localStorage.getItem('accessToken');
  });
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const loadUser = async () => {
      try {
        const userData = await apiClient.getMe();
        setUser(userData);
      } catch (err) {
        console.error('Ошибка загрузки пользователя:', err);
        setIsAuthenticated(false);
        setUser(null);
      }
    };

    loadUser();
  }, [isAuthenticated]);

  const login = async (username: string, password: string) => {
    await apiClient.login({ username, password });
    setIsAuthenticated(true);
  };

  const logout = async () => {
    await apiClient.logout();
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
