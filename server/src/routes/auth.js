import { Router } from 'express';
import { z } from 'zod';
import { authLimiter } from '../middleware/rateLimit.js';
import { registerUser, loginUser, refreshTokens } from '../services/authService.js';
import { requireAuth } from '../middleware/auth.js';
import { User } from '../models/User.js';

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

router.post('/register', authLimiter, async (req, res) => {
  try {
    const payload = registerSchema.parse(req.body);
    const { user, tokens } = await registerUser(payload);
    res.json({ user: { id: user.id, email: user.email, name: user.name }, tokens });
  } catch (err) {
    const message = err?.issues?.[0]?.message || err.message || 'Registration failed';
    res.status(400).json({ error: message });
  }
});

router.post('/login', authLimiter, async (req, res) => {
  try {
    const payload = loginSchema.parse(req.body);
    const { user, tokens } = await loginUser(payload);
    res.json({ user: { id: user.id, email: user.email, name: user.name }, tokens });
  } catch (err) {
    const message = err?.issues?.[0]?.message || err.message || 'Login failed';
    res.status(400).json({ error: message });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { refresh } = req.body;
    if (!refresh) return res.status(400).json({ error: 'Missing refresh token' });
    const tokens = refreshTokens(refresh);
    res.json({ tokens });
  } catch (err) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  const userDoc = await User.findById(req.user.sub).select('email name avatarUrl');
  if (!userDoc) return res.status(404).json({ error: 'Not found' });
  const user = {
    id: String(userDoc._id),
    email: userDoc.email,
    name: userDoc.name,
    avatarUrl: userDoc.avatarUrl
  };
  res.json({ user });
});

export default router;
