'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { api } from '../lib/api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  profileImage: string;
  totalPoints: number;
  xp: number;
  level: number;
  coins: number;
  currentStreak: number;
  longestStreak: number;
  productivityLevel: string;
  xpNeededForNext?: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUserStats: (updatedData: Partial<User>) => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const publicRoutes = ['/', '/login', '/register', '/forgot-password', '/admin/login'];

  const refreshProfile = async () => {
    try {
      const data = await api.get('/auth/profile');
      setUser(data.user);
    } catch (err) {
      console.error('Failed to refresh profile:', err);
      // If unauthorized, clear token and log out
      logout();
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const token = api.getToken();
      if (token) {
        try {
          const data = await api.get('/auth/profile');
          setUser(data.user);
        } catch (err) {
          console.error('Invalid token or API offline:', err);
          api.clearToken();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  useEffect(() => {
    // Route guard
    if (!loading) {
      const isPublic = publicRoutes.includes(pathname || '/');
      const token = api.getToken();
      
      if (!token && !isPublic) {
        router.push('/login');
      } else if (token && isPublic && pathname !== '/') {
        if (user?.role === 'ADMIN') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      } else if (token && user) {
        // Authenticated user path checking
        if (user.role === 'ADMIN') {
          const allowedAdminPaths = ['/admin', '/analytics', '/profile'];
          if (!allowedAdminPaths.includes(pathname || '') && !isPublic) {
            router.push('/admin');
          }
        } else if (user.role === 'USER') {
          const allowedUserPaths = ['/dashboard', '/tasks', '/achievements', '/leaderboard', '/profile'];
          if (!allowedUserPaths.includes(pathname || '') && !isPublic) {
            router.push('/dashboard');
          }
        }
      }
    }
  }, [user, loading, pathname]);

  const loginAction = async (email: string, password: string) => {
    setLoading(true);
    try {
      const data = await api.post('/auth/login', { email, password });
      api.setToken(data.token);
      setUser(data.user);
      if (data.user.role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const registerAction = async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      const data = await api.post('/auth/register', { name, email, password });
      api.setToken(data.token);
      setUser(data.user);
      if (data.user.role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const logout = () => {
    api.clearToken();
    setUser(null);
    router.push('/');
  };

  const updateUserStats = (updatedData: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...updatedData } as User : null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login: loginAction,
      register: registerAction,
      logout,
      updateUserStats,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
