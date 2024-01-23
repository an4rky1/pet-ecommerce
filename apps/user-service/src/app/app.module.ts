import { Module } from '@nestjs/common';
import {
  ConfigModule,
  GrpcModule,
  DatabaseModule,
  RedisModule,
  KafkaModule,
  HealthModule,
} from '@org/core';
import { UserModule } from '@org/user';
import { userEnvSchema } from '../env.schema';
import { PORT, ENV, GRPC } from '@org/shared';
import { UserEntities } from '@org/user';

const { UserEntity, ProfileEntity, UserSettingsEntity } = UserEntities;

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: userEnvSchema }),
    DatabaseModule.forRoot(
      ENV.USER_DB_URL
        ? { type: ENV.DB_TYPE, url: ENV.USER_DB_URL, entities: [UserEntity, ProfileEntity, UserSettingsEntity], synchronize: process.env.NODE_ENV === 'development', logging: false }
        : undefined,
    ),
    GrpcModule.forServer({ package: GRPC.USER_PACKAGE, protoPath: GRPC.USER_PROTO, url: `0.0.0.0:${PORT.GRPC_USER}` }),
    RedisModule.forRoot({ url: ENV.REDIS_URL, ttl: ENV.REDIS_TTL, keyPrefix: 'user:' }),
    KafkaModule.forRoot({ brokers: ENV.KAFKA_BROKERS, clientId: 'user-service', groupId: ENV.KAFKA_GROUP_ID }),
    HealthModule.forRoot({ enableDisk: true, enableMemory: true, enableRedis: true, enableKafka: true, memoryThresholdMB: 150 }),
    UserModule.forRoot({ enableEvents: true }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
