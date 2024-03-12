import { z } from 'zod';
import { baseEnvSchema } from '@org/core';

export const categoryEnvSchema = baseEnvSchema.extend({
  CATEGORY_PORT: z.coerce.number().default(3004),
  DB_TYPE: z.enum(['typeorm', 'drizzle']).default('typeorm'),
  CATEGORY_DB_URL: z.string().optional(),
  CATEGORY_DB_POOL_SIZE: z.coerce.number().default(10),
  GRPC_URL: z.string().default('localhost:50054'),
  GRPC_PROTO_PATH: z.string().default('./libs/contracts/proto/category.proto'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_TTL: z.coerce.number().default(3600),
  KAFKA_BROKERS: z.string().default('localhost:9092'),
  KAFKA_CLIENT_ID: z.string().default('category-service'),
  KAFKA_GROUP_ID: z.string().default('category-service-group'),
});

export type CategoryEnvConfig = z.infer<typeof categoryEnvSchema>;