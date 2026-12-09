import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import { createClient } from 'redis';

export interface AppRedisClient {
  readonly isOpen: boolean;
  connect(): Promise<unknown>;
  quit(): Promise<unknown>;
  disconnect(): unknown;
  ping(): Promise<string>;
  get(key: string): Promise<string | null>;
  set(
    key: string,
    value: string,
    options?: { EX?: number },
  ): Promise<string | null>;
  del(key: string): Promise<number>;
  on(event: 'error', listener: (err: unknown) => void): unknown;
}

declare module 'fastify' {
  interface FastifyInstance {
    redis: AppRedisClient;
  }
}

export interface RedisPluginOptions {
  redis?: AppRedisClient;
  redisUrl?: string;
  connect?: boolean;
}

function createAppRedisClient(redisUrl?: string): AppRedisClient {
  return createClient(
    redisUrl !== undefined ? { url: redisUrl } : undefined,
  );
}

async function redisPluginImpl(
  fastify: FastifyInstance,
  options: RedisPluginOptions,
): Promise<void> {
  if (fastify.hasDecorator('redis')) {
    return;
  }

  const client = options.redis ?? createAppRedisClient(options.redisUrl);
  const shouldConnect =
    options.connect ??
    (options.redis !== undefined || options.redisUrl !== undefined);

  client.on('error', (err: unknown) => {
    fastify.log.error(
      { errName: err instanceof Error ? err.name : 'RedisClientError' },
      'Redis client error',
    );
  });

  fastify.decorate('redis', client);

  if (shouldConnect) {
    fastify.addHook('onReady', async () => {
      if (!client.isOpen) {
        try {
          await client.connect();
        } catch (err) {
          fastify.log.error(
            { errName: err instanceof Error ? err.name : 'RedisConnectError' },
            'Failed to connect to Redis',
          );
          throw new Error('Redis connection failed during startup');
        }
      }
    });
  }

  fastify.addHook('onClose', async () => {
    if (client.isOpen) {
      try {
        await client.quit();
      } catch (err) {
        fastify.log.warn(
          { errName: err instanceof Error ? err.name : 'RedisCloseError' },
          'Redis quit failed during shutdown, forcing disconnect',
        );
        client.disconnect();
      }
    }
  });

  await Promise.resolve();
}

export const redisPlugin = fp(redisPluginImpl, {
  name: 'raas-redis',
});
