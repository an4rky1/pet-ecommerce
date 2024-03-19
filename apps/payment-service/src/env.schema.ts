import { z } from 'zod';
import { baseEnvSchema } from '@org/core';

export const paymentEnvSchema = baseEnvSchema.extend({
  PAYMENT_PORT: z.coerce.number().default(3003),
  DB_TYPE: z.enum(['typeorm', 'drizzle']).default('typeorm'),
  PAYMENT_DB_URL: z.string().optional(),
  GRPC_URL: z.string().default('localhost:50051'),
  GRPC_PROTO_PATH: z.string().default('./libs/contracts/proto/payment.proto'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_TTL: z.coerce.number().default(3600),
  KAFKA_BROKERS: z.string().default('localhost:9092'),
  KAFKA_CLIENT_ID: z.string().default('payment-service'),
  KAFKA_GROUP_ID: z.string().default('payment-service-group'),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_BOT_USERNAME: z.string().optional(),
  PUBLIC_PAYMENT_URL: z.string().optional(),
  PUBLIC_WEB_URL: z.string().optional(),
  // Payment-specific environment variables
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  PAYPAL_CLIENT_ID: z.string().optional(),
  PAYPAL_CLIENT_SECRET: z.string().optional(),
  PAYPAL_MODE: z.enum(['sandbox', 'live']).default('sandbox'),
  // JWT and bcrypt configuration (needed for CryptoModule)
  PAYMENT_JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must be at least 32 characters'),
  PAYMENT_JWT_EXPIRES_IN: z.string().default('15m'),
  PAYMENT_REFRESH_TOKEN_EXPIRES_IN: z.string().default('7d'),
  PAYMENT_BCRYPT_ROUNDS: z.coerce.number().default(12),
});

export type PaymentEnvConfig = z.infer<typeof paymentEnvSchema>;