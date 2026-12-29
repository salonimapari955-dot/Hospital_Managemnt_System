import app from './app.js';
import { config } from './config/index.js';

const server = app.listen(config.port, () => {
  console.log(`[HMS Backend] Listening on http://localhost:${config.port} (${config.nodeEnv})`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`[HMS Backend] Port ${config.port} is already in use.`);
    process.exit(1);
  }
  throw error;
});

function shutdown(signal) {
  console.log(`\n[HMS Backend] Received ${signal}, shutting down...`);
  server.close(() => process.exit(0));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
