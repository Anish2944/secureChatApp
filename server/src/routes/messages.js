import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { Conversation } from '../models/Conversation.js';
import { createMessage } from '../services/messageService.js';

const router = Router();
router.use(requireAuth);

const sendSchema = z.object({
  conversationId: z.string(),
  cipherText: z.string(),
  nonce: z.string(),
  mediaUrl: z.string().optional()
});

router.post('/', async (req, res) => {
  try {
    const payload = sendSchema.parse(req.body);
    const convo = await Conversation.findById(payload.conversationId);
    if (!convo || !convo.participants.map(String).includes(req.user.sub)) {
      return res.status(403).json({ error: 'No access to conversation' });
    }
    const msg = await createMessage({
      conversationId: payload.conversationId,
      senderId: req.user.sub,
      cipherText: payload.cipherText,
      nonce: payload.nonce,
      mediaUrl: payload.mediaUrl
    });
    res.json({ message: msg });
  } catch (err) {
    const message = err?.issues?.[0]?.message || err.message || 'Send failed';
    res.status(400).json({ error: message });
  }
});

export default router;
