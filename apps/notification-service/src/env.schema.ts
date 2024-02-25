import { z } from 'zod';
import { baseEnvSchema } from '@org/core';

export const notificationEnvSchema = baseEnvSchema.extend({
  NOTIFICATION_PORT: z.coerce.number().default(3003),
  DB_TYPE: z.enum(['typeorm', 'drizzle']).default('typeorm'),
  NOTIFICATION_DB_URL: z.string().optional(),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_TTL: z.coerce.number().default(3600),
  KAFKA_BROKERS: z.string().default('localhost:9092'),
  KAFKA_CLIENT_ID: z.string().default('notification-service'),
  KAFKA_GROUP_ID: z.string().default('notification-service-group'),
});
