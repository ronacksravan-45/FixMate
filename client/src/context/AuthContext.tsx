import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User } from '../types';
import { api, getStoredToken, setStoredToken } from '../lib/api';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    preferredCity?: string;
  }) => Promise<User>;
  registerTechnician: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    specialization: string;
    experienceYears: number;
    bio: string;
    startingPrice: number;
    categoryIds: string[];
    serviceLocations: string[];
  }) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await api<{ user: User }>('/auth/me');
      setUser(data.user);
      return data.user;
    } catch {
      setUser(null);
      setStoredToken(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      if (getStoredToken()) {
        await refreshUser();
      } else {
        // Also try cookie-based session silently
        try {
          const data = await api<{ user: User }>('/auth/me');
          setUser(data.user);
        } catch {
          setUser(null);
        }
      }
      setLoading(false);
    };
    init();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const data = await api<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    preferredCity?: string;
  }) => {
    const data = await api<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const registerTechnician = async (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    specialization: string;
    experienceYears: number;
    bio: string;
    startingPrice: number;
    categoryIds: string[];
    serviceLocations: string[];
  }) => {
    const data = await api<{ token: string; user: User }>('/auth/technician/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setStoredToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, registerTechnician, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

