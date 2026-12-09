import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';

describe('RaaS backend bootstrap', () => {
  it('returns initialized service metadata on GET /', async () => {
    const app = buildApp({ logger: false });

    const response = await app.inject({
      method: 'GET',
      url: '/',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      service: 'raas-backend',
      status: 'initialized',
    });

    await app.close();
  });
});
