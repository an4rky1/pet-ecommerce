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
import { AuthModule } from '@org/auth';
import { NotificationModule } from '@org/notification';
import { authEnvSchema } from '../env.schema';
import { PORT, ENV, GRPC } from '@org/shared';
import { UserAccountEntity, OAuthAccountEntity, SessionEntity } from '@org/auth';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: authEnvSchema }),
    DatabaseModule.forRootAsync({
      useFactory: (config: ConfigService) => {
        const dbUrl = config.get('AUTH_DB_URL');
        if (!dbUrl) return undefined;
        return {
          type: 'postgres',
          url: dbUrl,
          entities: [UserAccountEntity, OAuthAccountEntity, SessionEntity],
          synchronize: process.env.NODE_ENV === 'development',
          logging: false,
        };
      },
      inject: [ConfigService],
      imports: [ConfigModule],
    }),
    GrpcModule.forServer({ package: GRPC.AUTH_PACKAGE, protoPath: GRPC.AUTH_PROTO, url: `0.0.0.0:${PORT.GRPC_AUTH}` }),
    RedisModule.forRoot({ url: ENV.REDIS_URL, ttl: ENV.REDIS_TTL, keyPrefix: 'auth:' }),
    KafkaModule.forRoot({ brokers: ENV.KAFKA_BROKERS, clientId: 'auth-service', groupId: ENV.KAFKA_GROUP_ID }),
    HealthModule.forRoot({ enableDisk: true, enableMemory: true, enableRedis: true, enableKafka: true, memoryThresholdMB: 150 }),
    AuthModule,
    NotificationModule.forRoot({ enableEvents: true, emailProvider: 'mock', smsProvider: 'mock' }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
