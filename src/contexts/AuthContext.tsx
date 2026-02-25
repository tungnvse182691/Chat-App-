import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User } from '../types';
import { userApi } from '../services/api';

interface AuthContextType {
  currentUser: User | null;
  isLoading: boolean;
  login: (username: string, avatarUrl?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'chat_app_user';
export const AVATAR_CACHE_KEY = 'chat_app_avatar_cache';

export const getAvatarFromCache = (userId: string): string | undefined => {
  try {
    const cache = JSON.parse(localStorage.getItem(AVATAR_CACHE_KEY) || '{}') as Record<string, string>;
    return cache[userId];
  } catch {
    return undefined;
  }
};

const saveAvatarToCache = (userId: string, avatarUrl: string) => {
  try {
    const cache = JSON.parse(localStorage.getItem(AVATAR_CACHE_KEY) || '{}') as Record<string, string>;
    cache[userId] = avatarUrl;
    localStorage.setItem(AVATAR_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore
  }
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user từ localStorage khi khởi động
  useEffect(() => {
    const loadUser = async () => {
      const storedUser = localStorage.getItem(STORAGE_KEY);
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser) as User;
          setCurrentUser(user);
        } catch (error) {
          console.error('Error loading user from localStorage:', error);
          localStorage.removeItem(STORAGE_KEY);
        }
      }
      setIsLoading(false);
    };

    loadUser();
  }, []);

  const login = async (username: string, avatarUrl?: string) => {
    setIsLoading(true);
    try {
      // Nếu avatarUrl là base64 (chọn từ máy), chỉ lưu local, không gửi lên backend
      const isBase64 = avatarUrl?.startsWith('data:');
      const user = await userApi.createUser({
        username,
        avatarUrl: isBase64 ? undefined : avatarUrl,
      });

      // Gắn avatar base64 vào user trước khi lưu local
      if (isBase64 && avatarUrl) {
        user.avatarUrl = avatarUrl;
      }

      // Lưu avatar vào cache chung (để các account khác tra cứu)
      if (user.avatarUrl) {
        saveAvatarToCache(user.id, user.avatarUrl);
      }

      // Lưu vào state và localStorage
      setCurrentUser(user);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ currentUser, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
