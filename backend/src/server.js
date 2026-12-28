import app from './app.js';
import config, { assertProductionConfig } from './config/env.js';
import pool from './db/pool.js';

assertProductionConfig();

const server = app.listen(config.port, () => {
  console.log(`API listening on :${config.port} (${config.env})`);
});

// Graceful shutdown so containers/orchestrators can stop us cleanly
function shutdown(signal) {
  console.log(`${signal} received, shutting down`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
