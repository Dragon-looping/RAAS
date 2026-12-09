import Fastify from 'fastify';
import { describe, expect, it, vi } from 'vitest';
import { buildApp } from '../app.js';
import { loadConfig } from '../config/env.js';
import { redisPlugin, type AppRedisClient } from './redis.js';

function createMockRedisClient(overrides?: {
  connectImpl?: () => Promise<void>;
  quitImpl?: () => Promise<void>;
}): {
  client: AppRedisClient;
  connect: ReturnType<typeof vi.fn>;
  quit: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
} {
  let open = false;
  const connect = vi.fn(async () => {
    if (overrides?.connectImpl) {
      await overrides.connectImpl();
    }
    open = true;
  });
  const quit = vi.fn(async () => {
    if (overrides?.quitImpl) {
      await overrides.quitImpl();
    }
    open = false;
  });
  const disconnect = vi.fn(() => {
    open = false;
  });

  const client: AppRedisClient = {
    get isOpen() {
      return open;
    },
    connect,
    quit,
    disconnect,
    ping: vi.fn().mockResolvedValue('PONG'),
    get: vi.fn().mockResolvedValue(null),
    set: vi.fn().mockResolvedValue('OK'),
    del: vi.fn().mockResolvedValue(0),
    on: vi.fn(),
  };

  return { client, connect, quit, disconnect };
}

describe('redisPlugin', () => {
  it('decorates Fastify with redis and manages connect/quit lifecycle', async () => {
    const { client, connect, quit } = createMockRedisClient();
    const fastify = Fastify({ logger: false });

    await fastify.register(redisPlugin, { redis: client });

    fastify.get('/test-redis', () => {
      return { hasRedis: fastify.hasDecorator('redis') };
    });

    await fastify.ready();
    expect(connect).toHaveBeenCalledTimes(1);
    expect(fastify.redis).toBe(client);

    const response = await fastify.inject({
      method: 'GET',
      url: '/test-redis',
    });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ hasRedis: true });

    await fastify.close();
    expect(quit).toHaveBeenCalledTimes(1);
  });

  it('skips connect and quit when connect is false and client is not open', async () => {
    const { client, connect, quit } = createMockRedisClient();
    const fastify = Fastify({ logger: false });

    await fastify.register(redisPlugin, {
      redis: client,
      connect: false,
    });

    await fastify.ready();
    expect(connect).not.toHaveBeenCalled();

    await fastify.close();
    expect(quit).not.toHaveBeenCalled();
  });

  it('handles Redis connection failure safely without leaking credentials', async () => {
    const { client } = createMockRedisClient({
      connectImpl: () =>
        Promise.reject(
          new Error('connect ECONNREFUSED redis://:secretpass@127.0.0.1:6379'),
        ),
    });
    const fastify = Fastify({ logger: false });

    await fastify.register(redisPlugin, { redis: client });

    let caughtError: unknown;
    try {
      await fastify.ready();
    } catch (err) {
      caughtError = err;
    }

    expect(caughtError).toBeInstanceOf(Error);
    const message = (caughtError as Error).message;
    expect(message).toBe('Redis connection failed during startup');
    expect(message).not.toContain('secretpass');
    expect(message).not.toContain('redis://');

    await fastify.close();
  });

  it('registers with buildApp and shares the single injected Redis client', async () => {
    const { client, connect, quit } = createMockRedisClient();
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false, redis: client });

    await app.ready();
    expect(app.redis).toBe(client);
    expect(connect).toHaveBeenCalledTimes(1);

    await app.close();
    expect(quit).toHaveBeenCalledTimes(1);
  });
});
