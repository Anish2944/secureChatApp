import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { listUserConversations, createConversation } from '../services/conversationService.js';
import { Message } from '../models/Message.js';
import { Conversation } from '../models/Conversation.js';
import { User } from '../models/User.js';

const router = Router();
router.use(requireAuth);

// Helper to compute a friendly title for the current viewer
const computeTitle = (convo, viewerId) => {
  if (convo.isGroup) {
    return convo.title || 'Group chat';
  }
  const others = (convo.participants || []).filter((p) => String(p._id || p) !== String(viewerId));
  if (!others.length) return convo.title || 'Chat';
  const names = others.map((p) => p.name || p.email || 'User');
  return names.join(', ');
};

router.get('/', async (req, res) => {
  const conversations = await listUserConversations(req.user.sub);
  const withTitles = await Promise.all(conversations.map(async (convo) => {
    const computedTitle = computeTitle(convo, req.user.sub);
    // compute unread count
    const lastReadEntry = (convo.lastReads || []).find((r) => String(r.userId) === String(req.user.sub));
    const lastSeenAt = lastReadEntry?.lastSeenAt || new Date(0);
    const unreadCount = await Message.countDocuments({
      conversationId: convo._id,
      senderId: { $ne: req.user.sub },
      createdAt: { $gt: lastSeenAt }
    });
    return { ...convo.toObject(), computedTitle, unreadCount };
  }));
  res.json({ conversations: withTitles });
});

const createSchema = z.object({
  participantIds: z.array(z.string().min(1)),
  isGroup: z.boolean().optional(),
  title: z.string().optional()
});

router.post('/', async (req, res) => {
  try {
    const payload = createSchema.parse(req.body);
    const convo = await createConversation({
      initiatorId: req.user.sub,
      participantIds: payload.participantIds,
      isGroup: payload.isGroup,
      title: payload.title
    });
    // If no title provided, derive one from participants for DMs
    if (!convo.title) {
      const participants = await User.find({ _id: { $in: convo.participants } }).select('name email');
      convo.title = computeTitle({ ...convo.toObject(), participants }, req.user.sub);
      await convo.save();
    }
    res.json({ conversation: convo });
  } catch (err) {
    const message = err?.issues?.[0]?.message || err.message || 'Create conversation failed';
    res.status(400).json({ error: message });
  }
});

router.get('/:id/messages', async (req, res) => {
  const messages = await Message.find({ conversationId: req.params.id }).sort({ createdAt: 1 });
  res.json({ messages });
});

const upsertLastRead = async (conversationId, userId, messageId) => {
  await Conversation.findByIdAndUpdate(conversationId, {
    $pull: { lastReads: { userId } }
  });
  await Conversation.findByIdAndUpdate(conversationId, {
    $push: { lastReads: { userId, lastMessageId: messageId, lastSeenAt: new Date() } }
  });
};

// Mark all messages as read for this user up to newest
router.post('/:id/read', async (req, res) => {
  const convoId = req.params.id;
  const latest = await Message.findOne({ conversationId: convoId }).sort({ createdAt: -1 });
  const latestId = latest?._id || null;
  await upsertLastRead(convoId, req.user.sub, latestId);
  // Optionally mark all as seen for this user
  await Message.updateMany(
    { conversationId: convoId, senderId: { $ne: req.user.sub }, status: { $ne: 'seen' } },
    { status: 'seen' }
  );
  res.json({ ok: true });
});

router.get('/:id', async (req, res) => {
  const convo = await Conversation.findById(req.params.id)
    .populate('participants', 'name email avatarUrl')
    .populate('lastMessageRef');
  if (!convo) return res.status(404).json({ error: 'Conversation not found' });
  const computedTitle = computeTitle(convo, req.user.sub);
  const lastReadEntry = (convo.lastReads || []).find((r) => String(r.userId) === String(req.user.sub));
  const lastSeenAt = lastReadEntry?.lastSeenAt || new Date(0);
  const unreadCount = await Message.countDocuments({
    conversationId: convo._id,
    senderId: { $ne: req.user.sub },
    createdAt: { $gt: lastSeenAt }
  });
  res.json({ conversation: { ...convo.toObject(), computedTitle, unreadCount } });
});

export default router;
