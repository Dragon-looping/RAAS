import Fastify, { type FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { LogLevel } from './config/env.js';

const bootstrapResponseSchema = z.object({
  service: z.string(),
  status: z.string(),
});

export type BootstrapResponse = z.infer<typeof bootstrapResponseSchema>;

export interface BuildAppOptions {
  logger?: boolean;
  logLevel?: LogLevel;
}

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const loggerEnabled = options.logger ?? true;
  const app = Fastify({
    logger: loggerEnabled ? { level: options.logLevel ?? 'info' } : false,
  });

  app.get('/', (): BootstrapResponse => {
    return bootstrapResponseSchema.parse({
      service: 'raas-backend',
      status: 'initialized',
    });
  });

  return app;
}
