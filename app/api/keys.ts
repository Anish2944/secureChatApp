import { api } from './client';

export const upsertKeyBundle = async (payload: {
  identityKeyPub: string;
  signedPreKeyPub: string;
  oneTimePreKeysPub: string[];
}) => {
  const { data } = await api.put('/keys/me', payload);
  return data.bundle;
};

export const fetchKeyBundle = async (userId: string) => {
  const { data } = await api.get(`/keys/${userId}`);
  return data.bundle;
};
