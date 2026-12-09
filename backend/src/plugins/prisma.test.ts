import type { PrismaClient } from '@prisma/client';
import Fastify from 'fastify';
import { describe, expect, it, vi } from 'vitest';
import { buildApp } from '../app.js';
import { loadConfig } from '../config/env.js';
import { prismaPlugin } from './prisma.js';

function createMockPrismaClient(): {
  client: PrismaClient;
  connect: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
} {
  const connect = vi.fn().mockResolvedValue(undefined);
  const disconnect = vi.fn().mockResolvedValue(undefined);

  const client = {
    $connect: connect,
    $disconnect: disconnect,
  } as unknown as PrismaClient;

  return { client, connect, disconnect };
}

describe('prismaPlugin', () => {
  it('decorates Fastify with prisma and manages connect/disconnect lifecycle', async () => {
    const { client, connect, disconnect } = createMockPrismaClient();
    const fastify = Fastify({ logger: false });

    await fastify.register(prismaPlugin, { prisma: client });

    fastify.get('/test-prisma', () => {
      return { hasPrisma: fastify.hasDecorator('prisma') };
    });

    await fastify.ready();
    expect(connect).toHaveBeenCalledTimes(1);
    expect(fastify.prisma).toBe(client);

    const response = await fastify.inject({
      method: 'GET',
      url: '/test-prisma',
    });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ hasPrisma: true });

    await fastify.close();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it('skips $connect when connect is false while still disconnecting on close', async () => {
    const { client, connect, disconnect } = createMockPrismaClient();
    const fastify = Fastify({ logger: false });

    await fastify.register(prismaPlugin, {
      prisma: client,
      connect: false,
    });

    await fastify.ready();
    expect(connect).not.toHaveBeenCalled();

    await fastify.close();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it('registers with buildApp and shares the single injected PrismaClient', async () => {
    const { client, connect, disconnect } = createMockPrismaClient();
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false, prisma: client });

    await app.ready();
    expect(app.prisma).toBe(client);
    expect(connect).toHaveBeenCalledTimes(1);

    await app.close();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
