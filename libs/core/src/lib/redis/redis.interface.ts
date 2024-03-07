import { z } from 'zod';

export const redisSchema = z.object({
  REDIS_URL: z.string().startsWith('redis://'),
  REDIS_TTL: z.coerce.number().default(3600),
});

export type RedisConfig = z.infer<typeof redisSchema>;

export interface RedisModuleOptions {
  url: string;
  ttl?: number;
  keyPrefix?: string;
  retryAttempts?: number;
  retryDelay?: number;
}

export const REDIS_MODULE_OPTIONS = Symbol('REDIS_MODULE_OPTIONS');
