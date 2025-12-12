import { api } from './client';

export const sendMessage = async (payload: {
  conversationId: string;
  cipherText: string;
  nonce: string;
  mediaUrl?: string;
}) => {
  const { data } = await api.post('/messages', payload);
  return data.message;
};
