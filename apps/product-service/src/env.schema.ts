import { z } from 'zod';
import { baseEnvSchema } from '@org/core';

export const productEnvSchema = baseEnvSchema.extend({
  PRODUCT_PORT: z.coerce.number().default(3003),
  DB_TYPE: z.enum(['typeorm', 'drizzle']).default('typeorm'),
  PRODUCT_DB_URL: z.string().optional(),
  PRODUCT_DB_POOL_SIZE: z.coerce.number().default(10),
  GRPC_URL: z.string().default('localhost:50053'),
  GRPC_PROTO_PATH: z.string().default('./libs/contracts/proto/product.proto'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_TTL: z.coerce.number().default(3600),
  KAFKA_BROKERS: z.string().default('localhost:9092'),
  KAFKA_CLIENT_ID: z.string().default('product-service'),
  KAFKA_GROUP_ID: z.string().default('product-service-group'),
});

export type ProductEnvConfig = z.infer<typeof productEnvSchema>;