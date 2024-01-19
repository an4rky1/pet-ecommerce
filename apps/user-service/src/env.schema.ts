import { z } from 'zod';
import { baseEnvSchema } from '@org/core';

export const userEnvSchema = baseEnvSchema.extend({
  USER_PORT: z.coerce.number().default(3002),
  DB_TYPE: z.enum(['typeorm', 'drizzle']).default('typeorm'),
  USER_DB_URL: z.string().default('postgresql://postgres:postgres@localhost:5432/user_db'),
  USER_DB_POOL_SIZE: z.coerce.number().default(10),
  GRPC_URL: z.string().default('localhost:50052'),
  GRPC_PROTO_PATH: z.string().default('./libs/contracts/proto/user.proto'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_TTL: z.coerce.number().default(3600),
  KAFKA_BROKERS: z.string().default('localhost:9092'),
  KAFKA_CLIENT_ID: z.string().default('user-service'),
  KAFKA_GROUP_ID: z.string().default('user-service-group'),
});

export type UserEnvConfig = z.infer<typeof userEnvSchema>;
