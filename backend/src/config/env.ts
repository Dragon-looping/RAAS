import { z } from 'zod';

const NODE_ENV_VALUES = ['development', 'test', 'production'] as const;
const LOG_LEVEL_VALUES = [
  'fatal',
  'error',
  'warn',
  'info',
  'debug',
  'trace',
  'silent',
] as const;

export type NodeEnv = (typeof NODE_ENV_VALUES)[number];
export type LogLevel = (typeof LOG_LEVEL_VALUES)[number];

const portSchema = z.preprocess(
  (value) => (value === undefined || value === '' ? 8080 : Number(value)),
  z
    .number({ invalid_type_error: 'PORT must be a valid integer' })
    .int('PORT must be a whole integer')
    .min(1, 'PORT must be between 1 and 65535')
    .max(65535, 'PORT must be between 1 and 65535'),
);

const databaseUrlSchema = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z
    .string()
    .url('DATABASE_URL must be a valid connection URL')
    .refine(
      (url) => url.startsWith('postgresql://') || url.startsWith('postgres://'),
      'DATABASE_URL must use the postgresql:// or postgres:// scheme',
    )
    .optional(),
);

const redisUrlSchema = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z
    .string()
    .url('REDIS_URL must be a valid connection URL')
    .refine(
      (url) => url.startsWith('redis://') || url.startsWith('rediss://'),
      'REDIS_URL must use the redis:// or rediss:// scheme',
    )
    .optional(),
);

export const envSchema = z.object({
  NODE_ENV: z.enum(NODE_ENV_VALUES).default('development'),
  HOST: z.string().trim().min(1, 'HOST cannot be empty').default('127.0.0.1'),
  PORT: portSchema,
  LOG_LEVEL: z.enum(LOG_LEVEL_VALUES).default('info'),
  CORS_ORIGIN: z
    .string()
    .trim()
    .min(1, 'CORS_ORIGIN cannot be empty')
    .default('http://localhost:5173'),
  DATABASE_URL: databaseUrlSchema,
  REDIS_URL: redisUrlSchema,
});

export interface AppConfig {
  readonly nodeEnv: NodeEnv;
  readonly host: string;
  readonly port: number;
  readonly logLevel: LogLevel;
  readonly corsOrigin: string;
  readonly databaseUrl?: string;
  readonly redisUrl?: string;
}

export class ConfigValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigValidationError';
  }
}

function formatZodIssues(issues: readonly z.ZodIssue[]): string {
  return issues
    .map((issue) => {
      const field = issue.path.length > 0 ? issue.path.join('.') : 'config';
      return `- ${field}: ${issue.message}`;
    })
    .join('\n');
}

export function loadConfig(
  rawEnv: Record<string, string | undefined> = process.env,
): AppConfig {
  const result = envSchema.safeParse({
    NODE_ENV: rawEnv.NODE_ENV,
    HOST: rawEnv.HOST,
    PORT: rawEnv.PORT,
    LOG_LEVEL: rawEnv.LOG_LEVEL,
    CORS_ORIGIN: rawEnv.CORS_ORIGIN,
    DATABASE_URL: rawEnv.DATABASE_URL,
    REDIS_URL: rawEnv.REDIS_URL,
  });

  if (!result.success) {
    const details = formatZodIssues(result.error.issues);
    throw new ConfigValidationError(
      `Invalid backend configuration:\n${details}`,
    );
  }

  return {
    nodeEnv: result.data.NODE_ENV,
    host: result.data.HOST,
    port: result.data.PORT,
    logLevel: result.data.LOG_LEVEL,
    corsOrigin: result.data.CORS_ORIGIN,
    ...(result.data.DATABASE_URL !== undefined
      ? { databaseUrl: result.data.DATABASE_URL }
      : {}),
    ...(result.data.REDIS_URL !== undefined
      ? { redisUrl: result.data.REDIS_URL }
      : {}),
  };
}
