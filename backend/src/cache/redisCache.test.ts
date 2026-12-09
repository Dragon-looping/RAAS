import { describe, expect, it, vi } from 'vitest';
import type { AppRedisClient } from '../plugins/redis.js';
import { createCache } from './redisCache.js';

function createInMemoryRedisMock(): {
  client: AppRedisClient;
  setMock: ReturnType<typeof vi.fn>;
} {
  const store = new Map<string, string>();
  const setMock = vi.fn((key: string, value: string) => {
    store.set(key, value);
    return Promise.resolve('OK');
  });

  const client: AppRedisClient = {
    isOpen: true,
    connect: vi.fn().mockResolvedValue(undefined),
    quit: vi.fn().mockResolvedValue(undefined),
    disconnect: vi.fn(),
    ping: vi.fn().mockResolvedValue('PONG'),
    get: vi.fn((key: string) => Promise.resolve(store.get(key) ?? null)),
    set: setMock,
    del: vi.fn((key: string) => {
      const existed = store.delete(key);
      return Promise.resolve(existed ? 1 : 0);
    }),
    on: vi.fn(),
  };

  return { client, setMock };
}

describe('RedisCache', () => {
  it('stores and retrieves typed JSON values with optional TTL', async () => {
    const { client: redis, setMock } = createInMemoryRedisMock();
    const cache = createCache(redis);

    interface SamplePayload {
      slug: string;
      statusCode: number;
    }

    await cache.set(
      'endpoint:never-gonna',
      { slug: 'never-gonna', statusCode: 302 },
      60,
    );

    expect(setMock).toHaveBeenCalledWith(
      'endpoint:never-gonna',
      '{"slug":"never-gonna","statusCode":302}',
      { EX: 60 },
    );

    const result = await cache.get<SamplePayload>('endpoint:never-gonna');
    expect(result).toEqual({ slug: 'never-gonna', statusCode: 302 });
  });

  it('returns null when key does not exist', async () => {
    const { client: redis } = createInMemoryRedisMock();
    const cache = createCache(redis);

    const result = await cache.get('missing-key');
    expect(result).toBeNull();
  });

  it('returns null safely when cached JSON is malformed', async () => {
    const { client: redis } = createInMemoryRedisMock();
    await redis.set('corrupt-key', '{not-valid-json');
    const cache = createCache(redis);

    const result = await cache.get('corrupt-key');
    expect(result).toBeNull();
  });

  it('deletes keys and returns removed count', async () => {
    const { client: redis } = createInMemoryRedisMock();
    const cache = createCache(redis);

    await cache.set('temp-key', { ok: true });
    expect(await cache.del('temp-key')).toBe(1);
    expect(await cache.del('temp-key')).toBe(0);
    expect(await cache.get('temp-key')).toBeNull();
  });
});
