import { Module } from '@nestjs/common';
import {
  ConfigModule,
  GrpcModule,
  RedisModule,
  KafkaModule,
  HealthModule,
} from '@org/core';
import { AuthModule } from '@org/auth';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { authEnvSchema } from '../env.schema';
import {
  GRPC_URL,
  GRPC_PROTO_PATH,
  REDIS_URL,
  REDIS_TTL,
  REDIS_KEY_PREFIX,
  KAFKA_BROKERS,
  KAFKA_CLIENT_ID,
  KAFKA_GROUP_ID,
  HEALTH_MEMORY_THRESHOLD_MB,
} from './app.constants';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '../../.env',
      schema: authEnvSchema,
    }),
    GrpcModule.forServer({
      package: 'auth',
      protoPath: GRPC_PROTO_PATH,
      url: GRPC_URL,
    }),
    RedisModule.forRoot({
      url: REDIS_URL,
      ttl: REDIS_TTL,
      keyPrefix: REDIS_KEY_PREFIX,
    }),
    KafkaModule.forRoot({
      brokers: KAFKA_BROKERS,
      clientId: KAFKA_CLIENT_ID,
      groupId: KAFKA_GROUP_ID,
    }),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      memoryThresholdMB: HEALTH_MEMORY_THRESHOLD_MB,
    }),
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
