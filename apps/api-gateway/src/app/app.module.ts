import { Module } from '@nestjs/common';
import {
  ConfigModule,
  HttpModule,
  HealthModule,
  GrpcModule,
  RedisModule,
  KafkaModule,
} from '@org/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { gatewayEnvSchema } from '../env.schema';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '../../.env',
      schema: gatewayEnvSchema,
    }),
    HttpModule.forRoot({
      timeout: 5000,
      retries: 3,
    }),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      memoryThresholdMB: 200,
    }),
    GrpcModule.forClient({
      name: 'AUTH_SERVICE',
      package: 'auth',
      protoPath: 'libs/contracts/proto/auth.proto',
      url: process.env.GRPC_AUTH_URL ?? 'localhost:50051',
    }),
    GrpcModule.forClient({
      name: 'USER_SERVICE',
      package: 'user',
      protoPath: 'libs/contracts/proto/user.proto',
      url: process.env.GRPC_USER_URL ?? 'localhost:50052',
    }),
    RedisModule.forRoot({
      url: process.env.REDIS_URL ?? 'redis://localhost:6379',
      ttl: Number(process.env.REDIS_TTL) || 3600,
      keyPrefix: 'gateway:',
    }),
    KafkaModule.forRoot({
      brokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(','),
      clientId: process.env.KAFKA_CLIENT_ID ?? 'api-gateway',
      groupId: process.env.KAFKA_GROUP_ID ?? 'api-gateway-group',
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
