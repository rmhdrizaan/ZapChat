import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { User } from '@/types';
import { api } from '@/lib/api';
import { storage } from '@/lib/storage';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  loginWithQR: () => Promise<void>;
  loginAsGuest: () => Promise<void>;
}

interface RegisterData {
  username: string;
  email?: string;
  password: string;
  displayName: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Check for stored auth token
    const checkAuth = async () => {
      try {
        const token = storage.getToken();
        if (token) {
          const userData = await api.get('/users/me');
          setUser(userData);
        }
      } catch (error) {
        storage.clearToken();
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', { username, password });
      storage.setToken(response.token);
      setUser(response.user);
      queryClient.invalidateQueries();
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/register', data);
      storage.setToken(response.token);
      setUser(response.user);
      queryClient.invalidateQueries();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await api.post('/auth/logout');
      storage.clearToken();
      setUser(null);
      queryClient.clear();
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;
    
    try {
      const updatedUser = await api.patch(`/users/${user.id}`, updates);
      setUser(updatedUser);
    } catch (error) {
      console.error('Failed to update user:', error);
    }
  };

  const loginWithQR = async () => {
    // QR login implementation
    console.log('QR login');
  };

  const loginAsGuest = async () => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/guest');
      storage.setToken(response.token);
      setUser(response.user);
      queryClient.invalidateQueries();
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateUser,
    loginWithQR,
    loginAsGuest,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};