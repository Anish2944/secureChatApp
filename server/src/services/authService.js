import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { config } from '../config/env.js';

const signTokens = (userId) => ({
  access: jwt.sign({ sub: userId }, config.jwtAccessSecret, { expiresIn: config.accessTtl }),
  refresh: jwt.sign({ sub: userId }, config.jwtRefreshSecret, { expiresIn: config.refreshTtl })
});

export const registerUser = async ({ email, password, name }) => {
  const exists = await User.findOne({ email });
  if (exists) throw new Error('Email already in use');
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ email, passwordHash, name });
  const tokens = signTokens(user.id);
  return { user, tokens };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user) throw new Error('Invalid credentials');
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new Error('Invalid credentials');
  const tokens = signTokens(user.id);
  return { user, tokens };
};

export const refreshTokens = (refreshToken) => {
  const payload = jwt.verify(refreshToken, config.jwtRefreshSecret);
  const tokens = signTokens(payload.sub);
  return tokens;
};
