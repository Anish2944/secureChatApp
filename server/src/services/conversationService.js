import { Conversation } from '../models/Conversation.js';

export const listUserConversations = async (userId) => {
  const conversations = await Conversation.find({ participants: userId })
    .sort({ updatedAt: -1 })
    .populate('lastMessageRef')
    .populate('participants', 'name email avatarUrl');
  return conversations;
};

export const createConversation = async ({ initiatorId, participantIds, isGroup, title }) => {
  const unique = Array.from(new Set([...participantIds, initiatorId]));
  const convo = await Conversation.create({
    participants: unique,
    isGroup: !!isGroup,
    title
  });
  return convo;
};
