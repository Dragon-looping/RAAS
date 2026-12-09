import type { PrismaClient } from '@prisma/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../app.js';
import { loadConfig } from '../config/env.js';
import type { AppRedisClient } from '../plugins/redis.js';

function createMockPrisma(queryImpl: () => Promise<unknown>): {
  client: PrismaClient;
  queryRaw: ReturnType<typeof vi.fn>;
} {
  const queryRaw = vi.fn(queryImpl);
  const client = {
    $connect: vi.fn().mockResolvedValue(undefined),
    $disconnect: vi.fn().mockResolvedValue(undefined),
    $queryRaw: queryRaw,
  } as unknown as PrismaClient;

  return { client, queryRaw };
}

function createMockRedis(pingImpl: () => Promise<string>): {
  client: AppRedisClient;
  ping: ReturnType<typeof vi.fn>;
} {
  const ping = vi.fn(pingImpl);
  const client: AppRedisClient = {
    isOpen: true,
    connect: vi.fn().mockResolvedValue(undefined),
    quit: vi.fn().mockResolvedValue(undefined),
    disconnect: vi.fn(),
    ping,
    get: vi.fn().mockResolvedValue(null),
    set: vi.fn().mockResolvedValue('OK'),
    del: vi.fn().mockResolvedValue(0),
    on: vi.fn(),
  };

  return { client, ping };
}

describe('Health and readiness routes', () => {
  const appsToClose: Array<Awaited<ReturnType<typeof buildApp>>> = [];

  afterEach(async () => {
    while (appsToClose.length > 0) {
      const app = appsToClose.pop();
      if (app) {
        await app.close();
      }
    }
  });

  it('GET /health returns HTTP 200 with expected liveness payload', async () => {
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false });
    appsToClose.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      status: 'ok',
      service: 'raas-api',
      version: '0.1.0',
      environment: 'test',
    });
  });

  it('GET /health does not query PostgreSQL or Redis', async () => {
    const { client: prisma, queryRaw } = createMockPrisma(() =>
      Promise.resolve([{ '?column?': 1 }]),
    );
    const { client: redis, ping } = createMockRedis(() =>
      Promise.resolve('PONG'),
    );
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false, prisma, redis });
    appsToClose.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
    expect(queryRaw).not.toHaveBeenCalled();
    expect(ping).not.toHaveBeenCalled();
  });

  it('GET /health/ready returns HTTP 200 when both PostgreSQL and Redis are ready', async () => {
    const { client: prisma, queryRaw } = createMockPrisma(() =>
      Promise.resolve([{ '?column?': 1 }]),
    );
    const { client: redis, ping } = createMockRedis(() =>
      Promise.resolve('PONG'),
    );
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false, prisma, redis });
    appsToClose.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/health/ready',
    });

    expect(queryRaw).toHaveBeenCalledTimes(1);
    expect(ping).toHaveBeenCalledTimes(1);
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      status: 'ok',
      service: 'raas-api',
      version: '0.1.0',
      environment: 'test',
      checks: {
        database: 'up',
        redis: 'up',
      },
    });
  });

  it('GET /health/ready returns HTTP 503 when PostgreSQL is down and Redis is up', async () => {
    const { client: prisma } = createMockPrisma(() =>
      Promise.reject(
        new Error(
          'connect ECONNREFUSED postgresql://raas:supersecret@127.0.0.1:5433/raas',
        ),
      ),
    );
    const { client: redis } = createMockRedis(() => Promise.resolve('PONG'));
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false, prisma, redis });
    appsToClose.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/health/ready',
    });

    expect(response.statusCode).toBe(503);
    expect(response.body).not.toContain('supersecret');
    expect(response.body).not.toContain('ECONNREFUSED');
    expect(response.json()).toMatchObject({
      status: 'degraded',
      checks: {
        database: 'down',
        redis: 'up',
      },
    });
  });

  it('GET /health/ready returns HTTP 503 when Redis is down and PostgreSQL is up', async () => {
    const { client: prisma } = createMockPrisma(() =>
      Promise.resolve([{ '?column?': 1 }]),
    );
    const { client: redis } = createMockRedis(() =>
      Promise.reject(
        new Error('connect ECONNREFUSED redis://:redissecret@127.0.0.1:6379'),
      ),
    );
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false, prisma, redis });
    appsToClose.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/health/ready',
    });

    expect(response.statusCode).toBe(503);
    expect(response.body).not.toContain('redissecret');
    expect(response.body).not.toContain('ECONNREFUSED');
    expect(response.json()).toMatchObject({
      status: 'degraded',
      checks: {
        database: 'up',
        redis: 'down',
      },
    });
  });

  it('GET /health/ready returns HTTP 503 when both PostgreSQL and Redis are down', async () => {
    const { client: prisma } = createMockPrisma(() =>
      Promise.reject(new Error('DB down')),
    );
    const { client: redis } = createMockRedis(() =>
      Promise.reject(new Error('Redis down')),
    );
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false, prisma, redis });
    appsToClose.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/health/ready',
    });

    expect(response.statusCode).toBe(503);
    expect(response.json()).toMatchObject({
      status: 'degraded',
      checks: {
        database: 'down',
        redis: 'down',
      },
    });
  });
});
