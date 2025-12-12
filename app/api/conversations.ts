import { api } from './client';

export const listConversations = async () => {
  const { data } = await api.get('/conversations');
  return data.conversations as Array<{
    _id: string;
    title?: string;
    computedTitle?: string;
    participants?: Array<{ _id: string; name: string; email: string }>;
    lastMessageRef?: any;
    unreadCount?: number;
  }>;
};

export const fetchMessages = async (conversationId: string) => {
  const { data } = await api.get(`/conversations/${conversationId}/messages`);
  return data.messages || [];
};

export const getConversation = async (conversationId: string) => {
  const { data } = await api.get(`/conversations/${conversationId}`);
  return (data.conversation || null) as {
    _id: string;
    title?: string;
    computedTitle?: string;
    participants?: Array<{ _id: string; name: string; email: string; avatarUrl?: string }>;
    unreadCount?: number;
  };
};

export const markConversationRead = async (conversationId: string) => {
  await api.post(`/conversations/${conversationId}/read`);
};

export const createConversation = async (payload: { participantIds: string[]; isGroup?: boolean; title?: string }) => {
  const { data } = await api.post('/conversations', payload);
  return data.conversation;
};
