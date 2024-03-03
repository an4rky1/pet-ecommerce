import { Module } from '@nestjs/common';
import {
  ConfigModule,
  ConfigService,
  GrpcModule,
  DatabaseModule,
  RedisModule,
  HealthModule,
} from '@org/core';
import { UserModule } from '@org/user';
import { userEnvSchema } from '../env.schema';
import { PORT, ENV, GRPC } from '@org/shared';
import { UserEntity, ProfileEntity, UserSettingsEntity } from '@org/user';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: userEnvSchema }),
    DatabaseModule.forRoot({
      url:
        process.env.USER_DB_URL ||
        'postgres://postgres:postgres@localhost:5434/user_db',
      entities: [UserEntity, ProfileEntity, UserSettingsEntity],
      synchronize: process.env.NODE_ENV === 'development',
      logging: false,
    }),
    GrpcModule.forServer({
      package: GRPC.USER_PACKAGE,
      protoPath: GRPC.USER_PROTO,
      url: `0.0.0.0:${PORT.GRPC_USER}`,
    }),
    RedisModule.forRoot({
      url: ENV.REDIS_URL,
      ttl: ENV.REDIS_TTL,
      keyPrefix: 'user:',
    }),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      enableRedis: true,
      enableKafka: true,
      memoryThresholdMB: 150,
    }),
    UserModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
