import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import authRoutes from './routes/auth.js';
import conversationRoutes from './routes/conversations.js';
import messageRoutes from './routes/messages.js';
import keyRoutes from './routes/keys.js';
import userRoutes from './routes/users.js';
import { errorHandler } from './middleware/error.js';
import { generalLimiter } from './middleware/rateLimit.js';
import { config } from './config/env.js';

const app = express();
// Avoid 304 caching issues for API responses
app.disable('etag');
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
// Allow a bit more headroom for base64 media payloads
app.use(express.json({ limit: '15mb' }));
app.use(morgan('dev'));
app.use(generalLimiter);

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/auth', authRoutes);
app.use('/conversations', conversationRoutes);
app.use('/messages', messageRoutes);
app.use('/keys', keyRoutes);
app.use('/users', userRoutes);

app.use(errorHandler);

export default app;
