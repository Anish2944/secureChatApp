import http from 'http';
import { connectDb } from './config/db.js';
import app from './app.js';
import { initSockets } from './sockets/index.js';
import { config } from './config/env.js';

const start = async () => {
  await connectDb();
  const httpServer = http.createServer(app);
  initSockets(httpServer);
  httpServer.listen(config.port, () => {
    console.log(`Server listening on ${config.port}`);
  });
};

start().catch((err) => {
  console.error('Server failed to start', err);
  process.exit(1);
});
