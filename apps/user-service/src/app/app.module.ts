import { Module } from '@nestjs/common';
import {
  ConfigModule,
  ConfigService,
  GrpcModule,
  DatabaseModule,
  RedisModule,
  KafkaModule,
  HealthModule,
} from '@org/core';
import { UserModule } from '@org/user';
import { NotificationModule } from '@org/notification';
import { userEnvSchema } from '../env.schema';
import { PORT, ENV, GRPC } from '@org/shared';
import { UserEntities } from '@org/user';

const { UserEntity, ProfileEntity, UserSettingsEntity } = UserEntities;

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: userEnvSchema }),
    DatabaseModule.forRootAsync({
      useFactory: (config: ConfigService) => {
        const dbUrl = config.get('USER_DB_URL');
        if (!dbUrl) return undefined;
        return {
          type: ENV.DB_TYPE,
          url: dbUrl,
          entities: [UserEntity, ProfileEntity, UserSettingsEntity],
          synchronize: process.env.NODE_ENV === 'development',
          logging: false,
        };
      },
      inject: [ConfigService],
      imports: [ConfigModule],
    }),
    GrpcModule.forServer({ package: GRPC.USER_PACKAGE, protoPath: GRPC.USER_PROTO, url: `0.0.0.0:${PORT.GRPC_USER}` }),
    RedisModule.forRoot({ url: ENV.REDIS_URL, ttl: ENV.REDIS_TTL, keyPrefix: 'user:' }),
    KafkaModule.forRoot({ brokers: ENV.KAFKA_BROKERS, clientId: 'user-service', groupId: ENV.KAFKA_GROUP_ID }),
    HealthModule.forRoot({ enableDisk: true, enableMemory: true, enableRedis: true, enableKafka: true, memoryThresholdMB: 150 }),
    UserModule.forRoot({ enableEvents: true }),
    NotificationModule.forRoot({ enableEvents: true, emailProvider: 'mock', smsProvider: 'mock' }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
