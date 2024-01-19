import { z } from 'zod';
import { baseEnvSchema } from '@org/core';

export const authEnvSchema = baseEnvSchema.extend({
  AUTH_PORT: z.coerce.number().default(3001),
  DB_TYPE: z.enum(['typeorm', 'drizzle']).default('typeorm'),
  AUTH_DB_URL: z.string().default('postgresql://postgres:postgres@localhost:5432/auth_db'),
  AUTH_JWT_SECRET: z.string().default('change-me'),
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
});

export type AuthEnvConfig = z.infer<typeof authEnvSchema>;
