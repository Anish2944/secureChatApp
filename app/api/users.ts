import { api } from './client';

export const updateProfile = async (payload: { name: string; avatarUrl?: string }) => {
  const { data } = await api.put('/users/me', payload);
  return data.user;
};

export const findUserByEmail = async (email: string) => {
  const { data } = await api.get('/users/lookup', { params: { email } });
  return data.user as { id: string; email: string; name: string; avatarUrl?: string };
};
