import Fastify, { type FastifyInstance } from 'fastify';
import { z } from 'zod';

const bootstrapResponseSchema = z.object({
  service: z.string(),
  status: z.string(),
});

export type BootstrapResponse = z.infer<typeof bootstrapResponseSchema>;

export interface BuildAppOptions {
  logger?: boolean;
}

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const app = Fastify({
    logger: options.logger ?? true,
  });

  app.get('/', (): BootstrapResponse => {
    return bootstrapResponseSchema.parse({
      service: 'raas-backend',
      status: 'initialized',
    });
  });

  return app;
}
