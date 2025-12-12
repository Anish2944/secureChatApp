import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000
});

// Inject bearer token from storage
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Simple refresh flow: if 401, try refresh token once.
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

const refreshTokens = async () => {
  const refresh = await AsyncStorage.getItem('refreshToken');
  if (!refresh) return null;
  const { data } = await api.post('/auth/refresh', { refresh });
  await AsyncStorage.setItem('accessToken', data.tokens.access);
  await AsyncStorage.setItem('refreshToken', data.tokens.refresh);
  return data.tokens.access as string;
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      if (!isRefreshing) {
        isRefreshing = true;
        refreshPromise = refreshTokens().finally(() => {
          isRefreshing = false;
        });
      }
      const newToken = await refreshPromise;
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }
    }
    return Promise.reject(error);
  }
);
