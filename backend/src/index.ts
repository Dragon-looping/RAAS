import { buildApp } from './app.js';

const HOST = '127.0.0.1';
const PORT = 8080;

async function start(): Promise<void> {
  const app = buildApp({ logger: true });

  try {
    await app.listen({ host: HOST, port: PORT });
  } catch (err) {
    app.log.error(err, 'Failed to start RaaS backend');
    process.exit(1);
  }
}

void start();
