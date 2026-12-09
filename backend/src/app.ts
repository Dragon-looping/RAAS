import cors from '@fastify/cors';
import Fastify, { type FastifyInstance } from 'fastify';
import { loadConfig, type AppConfig } from './config/env.js';
import {
  registerHealthRoutes,
  SERVICE_NAME,
  SERVICE_VERSION,
} from './routes/health.js';

export interface BuildAppOptions {
  config?: AppConfig;
  logger?: boolean;
}

export async function buildApp(
  options: BuildAppOptions = {},
): Promise<FastifyInstance> {
  const config = options.config ?? loadConfig();
  const loggerEnabled = options.logger ?? true;

  const app = Fastify({
    logger: loggerEnabled ? { level: config.logLevel } : false,
  });

  await app.register(cors, {
    origin: config.corsOrigin,
  });

  app.get('/', () => {
    return {
      service: SERVICE_NAME,
      version: SERVICE_VERSION,
      status: 'ok',
    };
  });

  registerHealthRoutes(app, config);

  return app;
}
