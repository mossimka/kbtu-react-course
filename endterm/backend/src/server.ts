import { createApp } from './app.js';
import { env } from './config/env.js';
import { pool } from './db/client.js';

const server = createApp().listen(env.PORT, () => {
  console.log(`StarPaws API listening on port ${env.PORT}`);
});

async function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
