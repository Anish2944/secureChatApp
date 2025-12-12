import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login as apiLogin, register as apiRegister, fetchMe } from '../api/auth';
import { registerForPushNotificationsAsync } from '../notifications/registerPush';

type User = { id: string; email: string; name: string; avatarUrl?: string };

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  register: (payload: { email: string; password: string; name: string }) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (u: User | null) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Load tokens and profile on startup
  useEffect(() => {
    (async () => {
      try {
        const token = await AsyncStorage.getItem('accessToken');
        if (token) {
          const me = await fetchMe();
          setUser(me);
          registerForPushNotificationsAsync().catch(() => {});
        }
      } catch {
        await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAuthSuccess = async (payload: any) => {
    await AsyncStorage.setItem('accessToken', payload.tokens.access);
    await AsyncStorage.setItem('refreshToken', payload.tokens.refresh);
    setUser(payload.user);
    registerForPushNotificationsAsync().catch(() => {});
  };

  const login = async (payload: { email: string; password: string }) => {
    const data = await apiLogin(payload);
    await handleAuthSuccess(data);
  };

  const register = async (payload: { email: string; password: string; name: string }) => {
    const data = await apiRegister(payload);
    await handleAuthSuccess(data);
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
