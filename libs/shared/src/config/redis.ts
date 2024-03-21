import { getEnvValue, getEnvNum } from './env.js';

export const REDIS_URL = getEnvValue('REDIS_URL', 'redis://localhost:6379');
export const REDIS_TTL = getEnvNum('REDIS_TTL', 3600);
export const REDIS_KEY_PREFIX = getEnvValue('REDIS_KEY_PREFIX', 'saas:');

export const getRedisConfig = (prefix?: string) => ({
  url: REDIS_URL,
  ttl: REDIS_TTL,
  keyPrefix: prefix || REDIS_KEY_PREFIX,
});
