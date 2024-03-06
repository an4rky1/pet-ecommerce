import { z } from 'zod';
import { baseEnvSchema } from '@org/core';

export const authEnvSchema = baseEnvSchema.extend({
  AUTH_PORT: z.coerce.number().default(3001),
  DB_TYPE: z.enum(['typeorm', 'drizzle']).default('typeorm'),
  AUTH_DB_URL: z.string().optional(),
  AUTH_JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must be at least 32 characters'),
  AUTH_JWT_EXPIRES_IN: z.string().default('15m'),
  AUTH_REFRESH_TOKEN_EXPIRES_IN: z.string().default('7d'),
  AUTH_BCRYPT_ROUNDS: z.coerce.number().default(12),
  GRPC_URL: z.string().default('localhost:50051'),
  GRPC_PROTO_PATH: z.string().default('./libs/contracts/proto/auth.proto'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_TTL: z.coerce.number().default(3600),
  KAFKA_BROKERS: z.string().default('localhost:9092'),
  KAFKA_CLIENT_ID: z.string().default('auth-service'),
  KAFKA_GROUP_ID: z.string().default('auth-service-group'),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_BOT_USERNAME: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_REDIRECT_URI: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  GITHUB_REDIRECT_URI: z.string().optional(),
  PUBLIC_AUTH_URL: z.string().optional(),
  PUBLIC_WEB_URL: z.string().optional(),
});

export type AuthEnvConfig = z.infer<typeof authEnvSchema>;
