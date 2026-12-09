import type { FastifyInstance } from 'fastify';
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

export function registerHealthRoutes(
  app: FastifyInstance,
  config: AppConfig,
): void {
  app.get('/health', (): HealthResponse => {
    return buildHealthPayload(config);
  });

  app.get('/health/ready', async (request, reply): Promise<ReadinessResponse> => {
    const base = buildHealthPayload(config);

    try {
      await app.prisma.$queryRaw`SELECT 1`;
      return {
        ...base,
        status: 'ok',
        checks: {
          database: 'up',
        },
      };
    } catch (err) {
      request.log.error(
        { errName: err instanceof Error ? err.name : 'UnknownError' },
        'PostgreSQL readiness check failed',
      );

      return reply.status(503).send({
        ...base,
        status: 'degraded',
        checks: {
          database: 'down',
        },
      });
    }
  });
}
