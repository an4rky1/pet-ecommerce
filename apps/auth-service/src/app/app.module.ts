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
import { AuthEntities } from '@org/auth';

const { UserCredentialsEntity, SessionEntity, TokenEntity } = AuthEntities;

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: authEnvSchema }),
    DatabaseModule.forRootAsync({
      useFactory: (config: ConfigService) => {
        const dbUrl = config.get('AUTH_DB_URL');
        if (!dbUrl) return undefined;
        return {
          type: ENV.DB_TYPE,
          url: dbUrl,
          entities: [UserCredentialsEntity, SessionEntity, TokenEntity],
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
    AuthModule.forRoot({ jwtSecret: ENV.JWT_SECRET, enableEvents: true }),
    NotificationModule.forRoot({ enableEvents: true, emailProvider: 'mock', smsProvider: 'mock' }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
