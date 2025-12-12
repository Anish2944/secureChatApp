import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { KeyBundle } from '../models/KeyBundle.js';

const router = Router();
router.use(requireAuth);

const bundleSchema = z.object({
  identityKeyPub: z.string(),
  signedPreKeyPub: z.string(),
  oneTimePreKeysPub: z.array(z.string())
});

// Upsert own public key bundle
router.put('/me', async (req, res) => {
  try {
    const payload = bundleSchema.parse(req.body);
    const bundle = await KeyBundle.findOneAndUpdate(
      { userId: req.user.sub },
      { ...payload, userId: req.user.sub },
      { new: true, upsert: true }
    );
    res.json({ bundle });
  } catch (err) {
    const message = err?.issues?.[0]?.message || err.message || 'Key bundle save failed';
    res.status(400).json({ error: message });
  }
});

// Fetch someone else's public keys (server never sees private keys)
router.get('/:userId', async (req, res) => {
  const bundle = await KeyBundle.findOne({ userId: req.params.userId });
  if (!bundle) return res.status(404).json({ error: 'No keys published' });
  res.json({ bundle });
});

export default router;
