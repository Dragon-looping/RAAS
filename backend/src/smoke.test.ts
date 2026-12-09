import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { loadConfig } from './config/env.js';

describe('Backend HTTP smoke suite', () => {
  const appsToClose: Array<Awaited<ReturnType<typeof buildApp>>> = [];

  afterEach(async () => {
    while (appsToClose.length > 0) {
      const app = appsToClose.pop();
      if (app) {
        await app.close();
      }
    }
  });

  it('starts on an ephemeral port, serves /health, enforces CORS, returns 404 on unknown routes, and closes cleanly', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      HOST: '127.0.0.1',
      PORT: '8080',
      CORS_ORIGIN: 'http://localhost:5173',
    });

    const app = await buildApp({ config, logger: false });
    appsToClose.push(app);

    const address = await app.listen({ host: config.host, port: 0 });

    const healthResponse = await fetch(`${address}/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    expect(healthResponse.status).toBe(200);
    expect(healthResponse.headers.get('content-type')).toContain(
      'application/json',
    );
    expect(healthResponse.headers.get('access-control-allow-origin')).toBe(
      'http://localhost:5173',
    );

    const healthJson = (await healthResponse.json()) as {
      status: string;
      service: string;
      version: string;
      environment: string;
      uptimeSeconds: number;
    };
    expect(healthJson.status).toBe('ok');
    expect(healthJson.service).toBe('raas-api');
    expect(healthJson.environment).toBe('test');
    expect(typeof healthJson.uptimeSeconds).toBe('number');

    const preflightResponse = await fetch(`${address}/health`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:5173',
        'Access-Control-Request-Method': 'GET',
      },
    });
    expect(preflightResponse.status).toBe(204);
    expect(preflightResponse.headers.get('access-control-allow-origin')).toBe(
      'http://localhost:5173',
    );

    const notFoundResponse = await fetch(`${address}/unknown-smoke-path`);
    expect(notFoundResponse.status).toBe(404);

    await app.close();
    appsToClose.pop();
  });
});
