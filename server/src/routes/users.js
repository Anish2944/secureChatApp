import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { User } from '../models/User.js';

const router = Router();
router.use(requireAuth);

const profileSchema = z.object({
  name: z.string().min(2),
  avatarUrl: z.string().url().optional()
});

const pushTokenSchema = z.object({
  token: z.string().min(10)
});

router.get('/lookup', async (req, res) => {
  const email = String(req.query.email || '').toLowerCase();
  if (!email) return res.status(400).json({ error: 'Email is required' });
  const user = await User.findOne({ email }).lean();
  if (!user) return res.status(404).json({ error: 'User not found' });
  // Normalize to a simple object with an `id` field for the client.
  return res.json({
    user: {
      id: String(user._id),
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl
    }
  });
});

router.put('/me', async (req, res) => {
  try {
    const payload = profileSchema.parse(req.body);
    const updated = await User.findByIdAndUpdate(req.user.sub, payload, { new: true }).select('email name avatarUrl');
    res.json({ user: updated });
  } catch (err) {
    const message = err?.issues?.[0]?.message || err.message || 'Update failed';
    res.status(400).json({ error: message });
  }
});

// Save Expo push token
router.post('/push-token', async (req, res) => {
  try {
    const { token } = pushTokenSchema.parse(req.body);
    await User.findByIdAndUpdate(req.user.sub, { pushToken: token });
    res.json({ ok: true });
  } catch (err) {
    const message = err?.issues?.[0]?.message || err.message || 'Save token failed';
    res.status(400).json({ error: message });
  }
});

export default router;
