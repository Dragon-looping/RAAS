import { PrismaClient } from '@prisma/client';
import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

export interface PrismaPluginOptions {
  prisma?: PrismaClient;
  databaseUrl?: string;
  connect?: boolean;
}

function createPrismaClient(databaseUrl?: string): PrismaClient {
  if (databaseUrl !== undefined) {
    return new PrismaClient({ datasourceUrl: databaseUrl });
  }
  return new PrismaClient();
}

async function prismaPluginImpl(
  fastify: FastifyInstance,
  options: PrismaPluginOptions,
): Promise<void> {
  if (fastify.hasDecorator('prisma')) {
    return;
  }

  const prisma = options.prisma ?? createPrismaClient(options.databaseUrl);
  const shouldConnect =
    options.connect ??
    (options.prisma !== undefined || options.databaseUrl !== undefined);

  fastify.decorate('prisma', prisma);

  if (shouldConnect) {
    fastify.addHook('onReady', async () => {
      await prisma.$connect();
    });
  }

  fastify.addHook('onClose', async () => {
    await prisma.$disconnect();
  });

  await Promise.resolve();
}

export const prismaPlugin = fp(prismaPluginImpl, {
  name: 'raas-prisma',
});
