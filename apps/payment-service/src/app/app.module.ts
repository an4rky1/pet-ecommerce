import { Module } from '@nestjs/common';
import {
  ConfigModule,
  GrpcModule,
  DatabaseModule,
  RedisModule,
  HealthModule,
  CryptoModule,
} from '@org/core';
import { OrgPaymentModule } from '@org/payment';
import { paymentEnvSchema } from '../env.schema';
import {
  PORT,
  ENV,
  GRPC,
  getDatabaseUrl,
  getRedisConfig,
  getKafkaConfig,
} from '@org/shared';
import {
  PaymentEntity,
} from '@org/payment';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: paymentEnvSchema }),
    CryptoModule.forRoot({
      jwtSecret: process.env.PAYMENT_JWT_SECRET || 'change-me',
      jwtAccessExpires: process.env.PAYMENT_JWT_EXPIRES_IN || '15m',
      jwtRefreshExpires: process.env.PAYMENT_REFRESH_TOKEN_EXPIRES_IN || '7d',
      bcryptRounds: parseInt(process.env.PAYMENT_BCRYPT_ROUNDS || '12'),
    }),
    DatabaseModule.forRoot({
      url: getDatabaseUrl('PAYMENT'),
      entities: [PaymentEntity],
      synchronize: ENV.NODE_ENV === 'development',
      logging: false,
    }),
    GrpcModule.forServer({
      package: GRPC.PAYMENT_PACKAGE,
      protoPath: GRPC.PAYMENT_PROTO,
      url: `0.0.0.0:${PORT.GRPC_PAYMENT}`,
    }),
    RedisModule.forRoot(getRedisConfig('payment:')),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      enableRedis: true,
      enableKafka: true,
      memoryThresholdMB: ENV.HEALTH_MEMORY_THRESHOLD,
    }),
    OrgPaymentModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}