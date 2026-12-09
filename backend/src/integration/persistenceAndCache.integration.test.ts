import { randomUUID } from 'node:crypto';
import { DeliveryMode, Prisma } from '@prisma/client';
import type { FastifyInstance } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';
import { createCache } from '../cache/redisCache.js';
import { loadConfig } from '../config/env.js';

function requireIntegrationEnv(): {
  databaseUrl: string;
  redisUrl: string;
} {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  const redisUrl = process.env.REDIS_URL?.trim();

  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL is required to run persistence integration tests. Start PostgreSQL and configure DATABASE_URL.',
    );
  }

  if (!redisUrl) {
    throw new Error(
      'REDIS_URL is required to run cache integration tests. Start Redis and configure REDIS_URL.',
    );
  }

  return { databaseUrl, redisUrl };
}

describe('Persistence and cache integration suite', () => {
  const runId = randomUUID();
  const createdUserIds: string[] = [];
  const createdRedisKeys: string[] = [];
  let app: FastifyInstance | undefined;

  beforeAll(async () => {
    const { databaseUrl, redisUrl } = requireIntegrationEnv();
    const config = loadConfig({
      NODE_ENV: 'test',
      DATABASE_URL: databaseUrl,
      REDIS_URL: redisUrl,
    });

    app = await buildApp({ config, logger: false });

    try {
      await app.ready();
    } catch (err) {
      const reason = err instanceof Error ? err.name : 'UnknownError';
      throw new Error(
        `Integration test setup failed connecting to PostgreSQL or Redis (${reason}). Verify Docker services are running and healthy.`,
      );
    }
  });

  afterAll(async () => {
    if (app) {
      for (const key of createdRedisKeys) {
        await app.redis.del(key).catch(() => undefined);
      }

      if (createdUserIds.length > 0) {
        await app.prisma.user
          .deleteMany({
            where: { id: { in: createdUserIds } },
          })
          .catch(() => undefined);
      }

      await app.close();
    }
  });

  it('GET /health/ready reports both PostgreSQL and Redis as up', async () => {
    if (!app) throw new Error('App not initialized');
    const response = await app.inject({
      method: 'GET',
      url: '/health/ready',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      status: 'ok',
      checks: {
        database: 'up',
        redis: 'up',
      },
    });
  });

  it('persists User and Endpoint records and enforces unique email and slug constraints', async () => {
    if (!app) throw new Error('App not initialized');
    const email = `it-${runId}@test.raas.local`;
    const slug = `it-slug-${runId.slice(0, 8)}`;

    const user = await app.prisma.user.create({
      data: {
        email,
        displayName: 'Integration Test User',
        passwordHash: '$test-only-placeholder-hash$',
      },
    });
    createdUserIds.push(user.id);

    const endpoint = await app.prisma.endpoint.create({
      data: {
        userId: user.id,
        slug,
        title: 'Integration Test Endpoint',
        targetUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        deliveryMode: DeliveryMode.REDIRECT,
        statusCode: 302,
      },
    });

    const fetchedUser = await app.prisma.user.findUnique({
      where: { id: user.id },
      include: { endpoints: true },
    });

    expect(fetchedUser).not.toBeNull();
    expect(fetchedUser?.email).toBe(email);
    expect(fetchedUser?.endpoints).toHaveLength(1);
    expect(fetchedUser?.endpoints[0]?.id).toBe(endpoint.id);
    expect(fetchedUser?.endpoints[0]?.slug).toBe(slug);

    await expect(
      app.prisma.user.create({
        data: {
          email,
          passwordHash: '$test-only-placeholder-hash$',
        },
      }),
    ).rejects.toThrowError(Prisma.PrismaClientKnownRequestError);

    await expect(
      app.prisma.endpoint.create({
        data: {
          userId: user.id,
          slug,
          title: 'Duplicate Slug Endpoint',
          targetUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        },
      }),
    ).rejects.toThrowError(Prisma.PrismaClientKnownRequestError);
  });

  it('stores, retrieves, expires, and deletes JSON values in Redis', async () => {
    if (!app) throw new Error('App not initialized');
    const cache = createCache(app.redis);
    const key = `raas:it:${runId}:endpoint`;
    const ttlKey = `raas:it:${runId}:ttl`;
    const missingKey = `raas:it:${runId}:missing`;
    createdRedisKeys.push(key, ttlKey);

    interface CachedEndpoint {
      slug: string;
      statusCode: number;
    }

    await cache.set(key, { slug: 'never-gonna', statusCode: 302 }, 60);
    const hit = await cache.get<CachedEndpoint>(key);
    expect(hit).toEqual({ slug: 'never-gonna', statusCode: 302 });

    const deletedCount = await cache.del(key);
    expect(deletedCount).toBe(1);
    expect(await cache.get<CachedEndpoint>(key)).toBeNull();
    expect(await cache.get<CachedEndpoint>(missingKey)).toBeNull();

    await cache.set(ttlKey, { ephemeral: true }, 1);
    expect(await cache.get<{ ephemeral: boolean }>(ttlKey)).toEqual({
      ephemeral: true,
    });

    await new Promise((resolve) => setTimeout(resolve, 1150));
    expect(await cache.get<{ ephemeral: boolean }>(ttlKey)).toBeNull();
  });
});
