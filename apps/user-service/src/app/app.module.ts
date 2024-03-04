import { Module } from '@nestjs/common';
import {
  ConfigModule,
  GrpcModule,
  DatabaseModule,
  RedisModule,
  HealthModule,
} from '@org/core';
import { UserModule } from '@org/user';
import { userEnvSchema } from '../env.schema';
import { PORT, ENV, GRPC, getDatabaseUrl, getRedisConfig } from '@org/shared';
import { UserEntity, ProfileEntity, UserSettingsEntity } from '@org/user';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: userEnvSchema }),
    DatabaseModule.forRoot({
      url: getDatabaseUrl('USER'),
      entities: [UserEntity, ProfileEntity, UserSettingsEntity],
      synchronize: ENV.NODE_ENV === 'development',
      logging: false,
    }),
    GrpcModule.forServer({
      package: GRPC.USER_PACKAGE,
      protoPath: GRPC.USER_PROTO,
      url: `0.0.0.0:${PORT.GRPC_USER}`,
    }),
    RedisModule.forRoot(getRedisConfig('user:')),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      enableRedis: true,
      enableKafka: true,
      memoryThresholdMB: ENV.HEALTH_MEMORY_THRESHOLD,
    }),
    UserModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
