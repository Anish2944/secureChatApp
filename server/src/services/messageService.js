import { Message } from '../models/Message.js';
import { Conversation } from '../models/Conversation.js';

export const listMessages = async (conversationId) => {
  return Message.find({ conversationId }).sort({ createdAt: 1 });
};

export const createMessage = async ({ conversationId, senderId, cipherText, nonce, mediaUrl }) => {
  const msg = await Message.create({
    conversationId,
    senderId,
    cipherText,
    nonce,
    mediaUrl,
    status: 'sent'
  });
  await Conversation.findByIdAndUpdate(conversationId, { lastMessageRef: msg._id });
  return msg;
};
