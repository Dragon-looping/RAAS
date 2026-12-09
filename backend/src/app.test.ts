import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { loadConfig } from './config/env.js';

describe('RaaS Fastify application', () => {
  const appsToClose: Array<Awaited<ReturnType<typeof buildApp>>> = [];

  afterEach(async () => {
    while (appsToClose.length > 0) {
      const app = appsToClose.pop();
      if (app) {
        await app.close();
      }
    }
  });

  it('creates and closes the Fastify app cleanly without binding a port', async () => {
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false });
    appsToClose.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      service: 'raas-api',
      version: '0.1.0',
      status: 'ok',
    });
  });

  it('returns HTTP 404 for unknown routes', async () => {
    const config = loadConfig({ NODE_ENV: 'test' });
    const app = await buildApp({ config, logger: false });
    appsToClose.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/does-not-exist',
    });

    expect(response.statusCode).toBe(404);
  });

  it('applies configured CORS_ORIGIN headers', async () => {
    const config = loadConfig({
      NODE_ENV: 'test',
      CORS_ORIGIN: 'http://localhost:5173',
    });
    const app = await buildApp({ config, logger: false });
    appsToClose.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/health',
      headers: {
        origin: 'http://localhost:5173',
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173',
    );
  });
});
