import { z } from 'zod';
import { baseEnvSchema } from '@org/core';

export const cartEnvSchema = baseEnvSchema.extend({
  CART_PORT: z.coerce.number().default(3006),
  DB_TYPE: z.enum(['typeorm', 'drizzle']).default('typeorm'),
  CART_DB_URL: z.string().optional(),
  CART_DB_POOL_SIZE: z.coerce.number().default(10),
  GRPC_URL: z.string().default('localhost:50056'),
  GRPC_PROTO_PATH: z.string().default('./libs/contracts/proto/cart.proto'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_TTL: z.coerce.number().default(3600),
  KAFKA_BROKERS: z.string().default('localhost:9092'),
  KAFKA_CLIENT_ID: z.string().default('cart-service'),
  KAFKA_GROUP_ID: z.string().default('cart-service-group'),
});

export type CartEnvConfig = z.infer<typeof cartEnvSchema>;