import { describe, expect, it } from 'vitest';
import { ConfigValidationError, loadConfig } from './env.js';

describe('loadConfig', () => {
  it('returns sensible defaults when environment variables are omitted', () => {
    const config = loadConfig({});

    expect(config).toEqual({
      nodeEnv: 'development',
      host: '127.0.0.1',
      port: 8080,
      logLevel: 'info',
      corsOrigin: 'http://localhost:5173',
    });
  });

  it('parses valid environment overrides', () => {
    const config = loadConfig({
      NODE_ENV: 'production',
      HOST: '0.0.0.0',
      PORT: '3000',
      LOG_LEVEL: 'warn',
      CORS_ORIGIN: 'https://raas.example.com',
    });

    expect(config).toEqual({
      nodeEnv: 'production',
      host: '0.0.0.0',
      port: 3000,
      logLevel: 'warn',
      corsOrigin: 'https://raas.example.com',
    });
  });

  it('rejects invalid PORT values', () => {
    for (const badPort of ['abc', '0', '-1', '65536', '80.5']) {
      expect(() => loadConfig({ PORT: badPort })).toThrow(ConfigValidationError);
    }
  });

  it('rejects invalid NODE_ENV values', () => {
    expect(() => loadConfig({ NODE_ENV: 'staging' })).toThrow(
      ConfigValidationError,
    );
  });

  it('formats readable validation errors without throwing raw Zod internals', () => {
    let caught: unknown;
    try {
      loadConfig({
        NODE_ENV: 'invalid',
        PORT: 'not-a-number',
        LOG_LEVEL: 'verbose',
      });
    } catch (err) {
      caught = err;
    }

    expect(caught).toBeInstanceOf(ConfigValidationError);
    const message = (caught as ConfigValidationError).message;
    expect(message).toContain('Invalid backend configuration:');
    expect(message).toContain('- NODE_ENV:');
    expect(message).toContain('- PORT:');
    expect(message).toContain('- LOG_LEVEL:');
  });

  it('accepts valid DATABASE_URL overrides and rejects invalid schemes', () => {
    const validUrl =
      'postgresql://raas:secret@127.0.0.1:5432/raas?schema=public';
    const config = loadConfig({ DATABASE_URL: validUrl });
    expect(config.databaseUrl).toBe(validUrl);

    expect(() =>
      loadConfig({ DATABASE_URL: 'mysql://user:pass@localhost:3306/raas' }),
    ).toThrow(ConfigValidationError);
    expect(() => loadConfig({ DATABASE_URL: 'not-a-url' })).toThrow(
      ConfigValidationError,
    );
  });

  it('accepts valid REDIS_URL overrides and rejects invalid schemes', () => {
    const validUrl = 'redis://127.0.0.1:6379';
    const config = loadConfig({ REDIS_URL: validUrl });
    expect(config.redisUrl).toBe(validUrl);

    const tlsConfig = loadConfig({ REDIS_URL: 'rediss://cache.example.com:6380' });
    expect(tlsConfig.redisUrl).toBe('rediss://cache.example.com:6380');

    expect(() =>
      loadConfig({ REDIS_URL: 'http://127.0.0.1:6379' }),
    ).toThrow(ConfigValidationError);
    expect(() => loadConfig({ REDIS_URL: 'not-a-url' })).toThrow(
      ConfigValidationError,
    );
  });
});
