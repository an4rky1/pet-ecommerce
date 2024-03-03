import { Module } from '@nestjs/common';
import {
  ConfigModule,
  GrpcModule,
  DatabaseModule,
  RedisModule,
  HealthModule,
} from '@org/core';
import { AuthModule } from '@org/auth';
import { authEnvSchema } from '../env.schema';
import { PORT, ENV, GRPC } from '@org/shared';
import {
  UserAccountEntity,
  OAuthAccountEntity,
  SessionEntity,
} from '@org/auth';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: authEnvSchema }),
    DatabaseModule.forRoot({
      url:
        process.env.AUTH_DB_URL ||
        'postgres://postgres:postgres@localhost:5433/auth',
      entities: [UserAccountEntity, OAuthAccountEntity, SessionEntity],
      synchronize: process.env.NODE_ENV === 'development',
      logging: false,
    }),
    GrpcModule.forServer({
      package: GRPC.AUTH_PACKAGE,
      protoPath: GRPC.AUTH_PROTO,
      url: `0.0.0.0:${PORT.GRPC_AUTH}`,
    }),
    RedisModule.forRoot({
      url: ENV.REDIS_URL,
      ttl: ENV.REDIS_TTL,
      keyPrefix: 'auth:',
    }),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      enableRedis: true,
      enableKafka: true,
      memoryThresholdMB: 150,
    }),
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
