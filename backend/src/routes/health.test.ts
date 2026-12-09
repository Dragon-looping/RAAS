import type { PrismaClient } from '@prisma/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../app.js';
import { loadConfig } from '../config/env.js';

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

    const body = response.json<{
      status: string;
      service: string;
      version: string;
      environment: string;
      uptimeSeconds: number;
    }>();

    expect(body.status).toBe('ok');
    expect(body.service).toBe('raas-api');
    expect(body.version).toBe('0.1.0');
    expect(body.environment).toBe('test');
    expect(typeof body.uptimeSeconds).toBe('number');
    expect(body.uptimeSeconds).toBeGreaterThanOrEqual(0);
  });

  it('GET /health/ready returns HTTP 200 when PostgreSQL responds to SELECT 1', async () => {
    const { client, queryRaw } = createMockPrisma(() =>
      Promise.resolve([{ '?column?': 1 }]),
    );
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false, prisma: client });
    appsToClose.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/health/ready',
    });

    expect(queryRaw).toHaveBeenCalledTimes(1);
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      status: 'ok',
      service: 'raas-api',
      version: '0.1.0',
      environment: 'test',
      checks: {
        database: 'up',
      },
    });
  });

  it('GET /health/ready returns HTTP 503 without leaking secrets when PostgreSQL is unavailable', async () => {
    const { client, queryRaw } = createMockPrisma(() =>
      Promise.reject(
        new Error(
          'connect ECONNREFUSED postgresql://raas:supersecret@127.0.0.1:5433/raas',
        ),
      ),
    );
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false, prisma: client });
    appsToClose.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/health/ready',
    });

    expect(queryRaw).toHaveBeenCalledTimes(1);
    expect(response.statusCode).toBe(503);

    const rawText = response.body;
    expect(rawText).not.toContain('supersecret');
    expect(rawText).not.toContain('ECONNREFUSED');

    expect(response.json()).toMatchObject({
      status: 'degraded',
      service: 'raas-api',
      version: '0.1.0',
      environment: 'test',
      checks: {
        database: 'down',
      },
    });
  });

  it('GET /health does not query PostgreSQL', async () => {
    const { client, queryRaw } = createMockPrisma(() =>
      Promise.resolve([{ '?column?': 1 }]),
    );
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false, prisma: client });
    appsToClose.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
    expect(queryRaw).not.toHaveBeenCalled();
  });
});
