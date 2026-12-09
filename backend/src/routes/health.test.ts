import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';
import { loadConfig } from '../config/env.js';

describe('GET /health', () => {
  const appsToClose: Array<Awaited<ReturnType<typeof buildApp>>> = [];

  afterEach(async () => {
    while (appsToClose.length > 0) {
      const app = appsToClose.pop();
      if (app) {
        await app.close();
      }
    }
  });

  it('returns HTTP 200 with expected health payload', async () => {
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
});
