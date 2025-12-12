import 'dotenv/config';

export const config = {
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/securechat',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
  accessTtl: '15m',
  refreshTtl: '7d',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  expoAccessToken: process.env.EXPO_ACCESS_TOKEN || null
};
