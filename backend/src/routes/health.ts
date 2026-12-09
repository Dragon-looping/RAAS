import type { FastifyInstance, FastifyBaseLogger } from 'fastify';
import type { AppConfig } from '../config/env.js';

export const SERVICE_NAME = 'raas-api';
export const SERVICE_VERSION = '0.1.0';

export type DependencyState = 'up' | 'down';

export interface HealthResponse {
  status: 'ok';
  service: string;
  version: string;
  environment: AppConfig['nodeEnv'];
  uptimeSeconds: number;
}

export interface ReadinessResponse {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  environment: AppConfig['nodeEnv'];
  uptimeSeconds: number;
  checks: {
    database: DependencyState;
    redis: DependencyState;
  };
}

function buildHealthPayload(config: AppConfig): HealthResponse {
  return {
    status: 'ok',
    service: SERVICE_NAME,
    version: SERVICE_VERSION,
    environment: config.nodeEnv,
    uptimeSeconds: Math.floor(process.uptime()),
  };
}

async function checkDatabase(
  app: FastifyInstance,
  log: FastifyBaseLogger,
): Promise<DependencyState> {
  try {
    await app.prisma.$queryRaw`SELECT 1`;
    return 'up';
  } catch (err) {
    log.error(
      { errName: err instanceof Error ? err.name : 'UnknownError' },
      'PostgreSQL readiness check failed',
    );
    return 'down';
  }
}

async function checkRedis(
  app: FastifyInstance,
  log: FastifyBaseLogger,
): Promise<DependencyState> {
  try {
    const reply = await app.redis.ping();
    return reply === 'PONG' ? 'up' : 'down';
  } catch (err) {
    log.error(
      { errName: err instanceof Error ? err.name : 'UnknownError' },
      'Redis readiness check failed',
    );
    return 'down';
  }
}

export function registerHealthRoutes(
  app: FastifyInstance,
  config: AppConfig,
): void {
  app.get('/health', (): HealthResponse => {
    return buildHealthPayload(config);
  });

  app.get('/health/ready', async (request, reply): Promise<ReadinessResponse> => {
    const base = buildHealthPayload(config);

    const [database, redis] = await Promise.all([
      checkDatabase(app, request.log),
      checkRedis(app, request.log),
    ]);

    const allReady = database === 'up' && redis === 'up';

    const payload: ReadinessResponse = {
      ...base,
      status: allReady ? 'ok' : 'degraded',
      checks: {
        database,
        redis,
      },
    };

    if (!allReady) {
      return reply.status(503).send(payload);
    }

    return payload;
  });
}
