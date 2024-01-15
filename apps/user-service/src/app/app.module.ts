import { Module } from '@nestjs/common';
import {
  ConfigModule,
  GrpcModule,
  RedisModule,
  KafkaModule,
  HealthModule,
} from '@org/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { userEnvSchema } from '../env.schema';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '../../.env',
      schema: userEnvSchema,
    }),
    GrpcModule.forServer({
      package: 'user',
      protoPath: 'libs/contracts/proto/user.proto',
      url: process.env.GRPC_URL ?? 'localhost:50052',
    }),
    RedisModule.forRoot({
      url: process.env.REDIS_URL ?? 'redis://localhost:6379',
      ttl: Number(process.env.REDIS_TTL) || 3600,
      keyPrefix: 'user:',
    }),
    KafkaModule.forRoot({
      brokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(','),
      clientId: process.env.KAFKA_CLIENT_ID ?? 'user-service',
      groupId: process.env.KAFKA_GROUP_ID ?? 'user-service-group',
    }),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      memoryThresholdMB: 150,
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
