import { buildApp } from './app.js';
import { loadConfig } from './config/env.js';

async function start(): Promise<void> {
  const config = loadConfig();
  const app = buildApp({
    logger: true,
    logLevel: config.logLevel,
  });

  try {
    await app.listen({ host: config.host, port: config.port });
  } catch (err) {
    app.log.error(err, 'Failed to start RaaS backend');
    process.exit(1);
  }
}

void start();
