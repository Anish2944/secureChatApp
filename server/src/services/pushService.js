import { Expo } from 'expo-server-sdk';
import { config } from '../config/env.js';
import { User } from '../models/User.js';
import { Conversation } from '../models/Conversation.js';

const expo = new Expo({ accessToken: config.expoAccessToken || undefined });

export const sendPushToConversation = async ({ conversationId, senderId, messagePreview }) => {
  try {
    const convo = await Conversation.findById(conversationId).populate('participants', 'pushToken');
    if (!convo) return;
    const targets = (convo.participants || [])
      .filter((p) => p.pushToken && String(p._id) !== String(senderId))
      .map((p) => p.pushToken);
    if (!targets.length) return;
    const messages = targets.map((token) => ({
      to: token,
      sound: 'default',
      title: 'New message',
      body: messagePreview || 'New message received',
      data: { conversationId: String(conversationId) }
    }));
    const chunks = expo.chunkPushNotifications(messages);
    for (const chunk of chunks) {
      await expo.sendPushNotificationsAsync(chunk);
    }
  } catch (err) {
    console.error('Push send failed', err.message);
  }
};
