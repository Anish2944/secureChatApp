import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { createMessage } from '../services/messageService.js';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { sendPushToConversation } from '../services/pushService.js';

const upsertLastRead = async (conversationId, userId, messageId) => {
  await Conversation.findByIdAndUpdate(conversationId, {
    $pull: { lastReads: { userId } }
  });
  await Conversation.findByIdAndUpdate(conversationId, {
    $push: { lastReads: { userId, lastMessageId: messageId, lastSeenAt: new Date() } }
  });
};

export const initSockets = (httpServer) => {
  const io = new Server(httpServer, {
    cors: { origin: config.corsOrigin, methods: ['GET', 'POST'] }
  });

  // Authenticate sockets using the same JWT
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Missing token'));
      socket.user = jwt.verify(token, config.jwtAccessSecret);
      return next();
    } catch (err) {
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    // Client sends the conversation ids they belong to so we can scope events
    socket.on('join', (conversationIds) => {
      (conversationIds || []).forEach((id) => socket.join(id));
    });

    // When a user sends a message, save and broadcast to that conversation room
    socket.on('message:send', async (payload, cb) => {
      try {
        const { conversationId, cipherText, nonce, mediaUrl } = payload;
        const convo = await Conversation.findById(conversationId);
        if (!convo || !convo.participants.map(String).includes(socket.user.sub)) {
          return cb?.({ error: 'No access' });
        }
        const msg = await createMessage({
          conversationId,
          senderId: socket.user.sub,
          cipherText,
          nonce,
          mediaUrl
        });
        io.to(conversationId).emit('message:new', msg);
        // Fire and forget push notification with a short preview (cipherText intentionally not decrypted here)
        sendPushToConversation({
          conversationId,
          senderId: socket.user.sub,
          messagePreview: mediaUrl ? 'Sent a media attachment' : 'New message'
        });
        cb?.(msg); // ack to sender
      } catch (err) {
        cb?.({ error: 'Send failed' });
      }
    });

    // Update delivery status
    socket.on('message:delivered', async (messageId) => {
      const msg = await Message.findByIdAndUpdate(messageId, { status: 'delivered' }, { new: true });
      if (msg) await upsertLastRead(msg.conversationId, socket.user.sub, messageId);
      io.to(msg.conversationId.toString()).emit('message:status', { messageId, status: 'delivered' });
    });

    socket.on('message:seen', async (messageId) => {
      const msg = await Message.findByIdAndUpdate(messageId, { status: 'seen' }, { new: true });
      if (msg) await upsertLastRead(msg.conversationId, socket.user.sub, messageId);
      io.to(msg.conversationId.toString()).emit('message:status', { messageId, status: 'seen' });
    });
  });

  return io;
};
