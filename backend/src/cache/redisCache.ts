import type { AppRedisClient } from '../plugins/redis.js';

export interface CacheClient {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<number>;
}

export class RedisCache implements CacheClient {
  private readonly client: AppRedisClient;

  constructor(client: AppRedisClient) {
    this.client = client;
  }

  async get<T>(key: string): Promise<T | null> {
    const raw = await this.client.get(key);
    if (raw === null) {
      return null;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    const serialized = JSON.stringify(value);
    if (ttlSeconds !== undefined) {
      await this.client.set(key, serialized, { EX: ttlSeconds });
      return;
    }
    await this.client.set(key, serialized);
  }

  async del(key: string): Promise<number> {
    return this.client.del(key);
  }
}

export function createCache(client: AppRedisClient): CacheClient {
  return new RedisCache(client);
}
