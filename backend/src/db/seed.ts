import { pathToFileURL } from 'node:url';
import { DeliveryMode, PrismaClient } from '@prisma/client';

export const DEV_SEED_USER = {
  email: 'dev@raas.local',
  displayName: 'RaaS Local Dev',
  // Clearly marked non-functional development placeholder; never use in production auth.
  passwordHash: '$dev-only-placeholder-hash$not-for-production-auth',
  isActive: true,
} as const;

export const DEV_SEED_ENDPOINTS = [
  {
    slug: 'never-gonna',
    title: 'Classic Rickroll Redirect',
    targetUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    deliveryMode: DeliveryMode.REDIRECT,
    statusCode: 302,
    isActive: true,
  },
  {
    slug: 'rickroll-html',
    title: 'Embedded Rickroll Page',
    targetUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    deliveryMode: DeliveryMode.HTML,
    statusCode: 200,
    isActive: true,
  },
  {
    slug: 'rickroll-json',
    title: 'JSON Rickroll Payload',
    targetUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    deliveryMode: DeliveryMode.JSON,
    statusCode: 200,
    isActive: true,
  },
] as const;

export interface SeedResult {
  userEmail: string;
  endpointSlugs: string[];
}

export function assertSeedAllowed(nodeEnv: string | undefined): void {
  if (nodeEnv === 'production') {
    throw new Error('Refusing to run database seed in production environment');
  }
}

export async function runSeed(
  prisma: PrismaClient,
  nodeEnv: string | undefined = process.env.NODE_ENV,
): Promise<SeedResult> {
  assertSeedAllowed(nodeEnv);

  const user = await prisma.user.upsert({
    where: { email: DEV_SEED_USER.email },
    update: {
      displayName: DEV_SEED_USER.displayName,
      isActive: DEV_SEED_USER.isActive,
    },
    create: {
      email: DEV_SEED_USER.email,
      displayName: DEV_SEED_USER.displayName,
      passwordHash: DEV_SEED_USER.passwordHash,
      isActive: DEV_SEED_USER.isActive,
    },
  });

  const endpointSlugs: string[] = [];

  for (const endpoint of DEV_SEED_ENDPOINTS) {
    const record = await prisma.endpoint.upsert({
      where: { slug: endpoint.slug },
      update: {
        userId: user.id,
        title: endpoint.title,
        targetUrl: endpoint.targetUrl,
        deliveryMode: endpoint.deliveryMode,
        statusCode: endpoint.statusCode,
        isActive: endpoint.isActive,
      },
      create: {
        userId: user.id,
        slug: endpoint.slug,
        title: endpoint.title,
        targetUrl: endpoint.targetUrl,
        deliveryMode: endpoint.deliveryMode,
        statusCode: endpoint.statusCode,
        isActive: endpoint.isActive,
      },
    });
    endpointSlugs.push(record.slug);
  }

  return {
    userEmail: user.email,
    endpointSlugs,
  };
}

async function main(): Promise<void> {
  assertSeedAllowed(process.env.NODE_ENV);
  const prisma = new PrismaClient();

  try {
    const result = await runSeed(prisma, process.env.NODE_ENV);
    console.info(
      `Seeded local dev user (${result.userEmail}) with ${String(result.endpointSlugs.length)} endpoints: ${result.endpointSlugs.join(', ')}`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntrypoint) {
  main().catch((err: unknown) => {
    console.error(
      err instanceof Error ? err.message : 'Database seed failed',
    );
    process.exit(1);
  });
}
