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
import {
  PORT,
  ENV,
  GRPC,
  getDatabaseUrl,
  getRedisConfig,
  getKafkaConfig,
} from '@org/shared';
import {
  UserAccountEntity,
  OAuthAccountEntity,
  SessionEntity,
} from '@org/auth';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: authEnvSchema }),
    DatabaseModule.forRoot({
      url: getDatabaseUrl('AUTH'),
      entities: [UserAccountEntity, OAuthAccountEntity, SessionEntity],
      synchronize: ENV.NODE_ENV === 'development',
      logging: false,
    }),
    GrpcModule.forServer({
      package: GRPC.AUTH_PACKAGE,
      protoPath: GRPC.AUTH_PROTO,
      url: `0.0.0.0:${PORT.GRPC_AUTH}`,
    }),
    RedisModule.forRoot(getRedisConfig('auth:')),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      enableRedis: true,
      enableKafka: true,
      memoryThresholdMB: ENV.HEALTH_MEMORY_THRESHOLD,
    }),
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
