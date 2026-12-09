import cors from '@fastify/cors';
import type { PrismaClient } from '@prisma/client';
import Fastify, { type FastifyInstance } from 'fastify';
import { loadConfig, type AppConfig } from './config/env.js';
import { prismaPlugin } from './plugins/prisma.js';
import { redisPlugin, type AppRedisClient } from './plugins/redis.js';
import {
  registerHealthRoutes,
  SERVICE_NAME,
  SERVICE_VERSION,
} from './routes/health.js';

export interface BuildAppOptions {
  config?: AppConfig;
  logger?: boolean;
  prisma?: PrismaClient;
  redis?: AppRedisClient;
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

  await app.register(prismaPlugin, {
    ...(options.prisma !== undefined ? { prisma: options.prisma } : {}),
    ...(config.databaseUrl !== undefined
      ? { databaseUrl: config.databaseUrl }
      : {}),
  });

  await app.register(redisPlugin, {
    ...(options.redis !== undefined ? { redis: options.redis } : {}),
    ...(config.redisUrl !== undefined ? { redisUrl: config.redisUrl } : {}),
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
