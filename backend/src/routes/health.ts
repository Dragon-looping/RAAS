import type { FastifyInstance } from 'fastify';
import type { AppConfig } from '../config/env.js';

export const SERVICE_NAME = 'raas-api';
export const SERVICE_VERSION = '0.1.0';

export interface HealthResponse {
  status: 'ok';
  service: string;
  version: string;
  environment: AppConfig['nodeEnv'];
  uptimeSeconds: number;
}

export function registerHealthRoutes(
  app: FastifyInstance,
  config: AppConfig,
): void {
  app.get('/health', (): HealthResponse => {
    return {
      status: 'ok',
      service: SERVICE_NAME,
      version: SERVICE_VERSION,
      environment: config.nodeEnv,
      uptimeSeconds: Math.floor(process.uptime()),
    };
  });
}
