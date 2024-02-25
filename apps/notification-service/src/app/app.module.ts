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
import { NotificationModule } from '@org/notification';
import { notificationEnvSchema } from '../env.schema';
import { PORT, ENV, GRPC } from '@org/shared';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: notificationEnvSchema }),
    DatabaseModule.forRootAsync({
      useFactory: (config: ConfigService) => {
        const dbUrl = config.get('NOTIFICATION_DB_URL');
        if (!dbUrl) return undefined;
        return {
          type: ENV.DB_TYPE,
          url: dbUrl,
          entities: [],
          synchronize: process.env.NODE_ENV === 'development',
          logging: false,
        };
      },
      inject: [ConfigService],
      imports: [ConfigModule],
    }),
    RedisModule.forRoot({ url: ENV.REDIS_URL, ttl: ENV.REDIS_TTL, keyPrefix: 'notification:' }),
    KafkaModule.forRoot({ brokers: ENV.KAFKA_BROKERS, clientId: 'notification-service', groupId: ENV.KAFKA_GROUP_ID }),
    HealthModule.forRoot({ enableDisk: true, enableMemory: true, enableRedis: true, enableKafka: true, memoryThresholdMB: 150 }),
    NotificationModule.forRoot({ enableEvents: true, emailProvider: 'mock', smsProvider: 'mock' }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
