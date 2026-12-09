import type { PrismaClient } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import {
  assertSeedAllowed,
  DEV_SEED_ENDPOINTS,
  DEV_SEED_USER,
  runSeed,
} from './seed.js';

describe('Database seed script', () => {
  it('blocks seeding when NODE_ENV is production', async () => {
    const userUpsert = vi.fn();
    const endpointUpsert = vi.fn();
    const mockPrisma = {
      user: { upsert: userUpsert },
      endpoint: { upsert: endpointUpsert },
    } as unknown as PrismaClient;

    expect(() => {
      assertSeedAllowed('production');
    }).toThrow('Refusing to run database seed in production environment');
    await expect(runSeed(mockPrisma, 'production')).rejects.toThrow(
      'Refusing to run database seed in production environment',
    );
    expect(userUpsert).not.toHaveBeenCalled();
    expect(endpointUpsert).not.toHaveBeenCalled();
  });

  it('upserts the dev user and all representative endpoints idempotently', async () => {
    const userUpsert = vi.fn().mockResolvedValue({
      id: '00000000-0000-0000-0000-000000000001',
      email: DEV_SEED_USER.email,
    });
    const endpointUpsert = vi.fn().mockImplementation(
      (args: { where: { slug: string } }) =>
        Promise.resolve({ slug: args.where.slug }),
    );

    const mockPrisma = {
      user: { upsert: userUpsert },
      endpoint: { upsert: endpointUpsert },
    } as unknown as PrismaClient;

    const result = await runSeed(mockPrisma, 'development');

    expect(userUpsert).toHaveBeenCalledTimes(1);
    expect(endpointUpsert).toHaveBeenCalledTimes(DEV_SEED_ENDPOINTS.length);
    expect(result).toEqual({
      userEmail: 'dev@raas.local',
      endpointSlugs: ['never-gonna', 'rickroll-html', 'rickroll-json'],
    });
  });
});
