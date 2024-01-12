import { z } from 'zod';
import { validateEnv } from './config.validator';
import { baseEnvSchema } from './config.interface';

describe('Config Validator', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('should pass with valid defaults', () => {
    process.env = { NODE_ENV: 'development' };

    const result = validateEnv(undefined, baseEnvSchema);

    expect(result.NODE_ENV).toBe('development');
    expect(result.PORT).toBe(3000);
    expect(result.LOG_LEVEL).toBe('info');
  });

  it('should parse custom port from env', () => {
    process.env = { NODE_ENV: 'production', PORT: '8080' };

    const result = validateEnv(undefined, baseEnvSchema);

    expect(result.PORT).toBe(8080);
  });

  it('should throw on invalid NODE_ENV', () => {
    process.env = { NODE_ENV: 'invalid' };

    expect(() => validateEnv(undefined, baseEnvSchema)).toThrow(
      /Environment validation failed/,
    );
  });

  it('should throw on invalid LOG_LEVEL', () => {
    process.env = { NODE_ENV: 'development', LOG_LEVEL: 'verbose' };

    expect(() => validateEnv(undefined, baseEnvSchema)).toThrow(
      /Environment validation failed/,
    );
  });

  it('should merge custom schema fields', () => {
    const customSchema = baseEnvSchema.extend({
      DATABASE_URL: z.string().url(),
      REDIS_URL: z.string().url(),
    });

    process.env = {
      NODE_ENV: 'development',
      DATABASE_URL: 'postgresql://localhost:5432/test',
      REDIS_URL: 'redis://localhost:6379',
    };

    const result = validateEnv(undefined, customSchema);

    expect(result.DATABASE_URL).toBe('postgresql://localhost:5432/test');
    expect(result.REDIS_URL).toBe('redis://localhost:6379');
  });

  it('should report all missing required fields', () => {
    process.env = {};

    expect(() => validateEnv(undefined, baseEnvSchema.extend({
      REQUIRED_VAR: z.string(),
    }))).toThrow(/REQUIRED_VAR/);
  });
});
