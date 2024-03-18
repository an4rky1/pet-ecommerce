import { z } from 'zod';
import { baseEnvSchema } from '@org/core';

export const orderEnvSchema = baseEnvSchema.extend({
  ORDER_PORT: z.coerce.number().default(3002),
  DB_TYPE: z.enum(['typeorm', 'drizzle']).default('typeorm'),
  ORDER_DB_URL: z.string().optional(),
  GRPC_URL: z.string().default('localhost:50051'),
  GRPC_PROTO_PATH: z.string().default('./libs/contracts/proto/order.proto'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_TTL: z.coerce.number().default(3600),
  KAFKA_BROKERS: z.string().default('localhost:9092'),
  KAFKA_CLIENT_ID: z.string().default('order-service'),
  KAFKA_GROUP_ID: z.string().default('order-service-group'),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_BOT_USERNAME: z.string().optional(),
  PUBLIC_ORDER_URL: z.string().optional(),
  PUBLIC_WEB_URL: z.string().optional(),
});

export type OrderEnvConfig = z.infer<typeof orderEnvSchema>;