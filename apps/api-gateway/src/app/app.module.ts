import { Module } from '@nestjs/common';
import {
  ConfigModule,
  HttpModule,
  HealthModule,
  GrpcModule,
  RedisModule,
  KafkaModule,
  GraphQLGatewayModule,
} from '@org/core';
import { GatewayModule } from '@org/gateway';
import { gatewayEnvSchema } from '../env.schema';
import { PORT, ENV, GRPC, APP } from '@org/shared';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: gatewayEnvSchema }),
    GraphQLGatewayModule.forRoot({
      server: { introspection: true },
    }),
    HttpModule.forRoot({ timeout: 5000, retries: 3 }),
    HealthModule.forRoot({ enableDisk: true, enableMemory: true, enableRedis: true, enableKafka: true, memoryThresholdMB: 200 }),
    GrpcModule.forClient({
      name: 'AUTH_SERVICE',
      package: GRPC.AUTH_PACKAGE,
      protoPath: GRPC.AUTH_PROTO,
      url: GRPC.AUTH_URL,
    }),
    GrpcModule.forClient({
      name: 'USER_SERVICE',
      package: GRPC.USER_PACKAGE,
      protoPath: GRPC.USER_PROTO,
      url: GRPC.USER_URL,
    }),
    RedisModule.forRoot({ url: ENV.REDIS_URL, ttl: ENV.REDIS_TTL, keyPrefix: 'gateway:' }),
    KafkaModule.forRoot({
      brokers: ENV.KAFKA_BROKERS,
      clientId: 'api-gateway',
      groupId: ENV.KAFKA_GROUP_ID,
    }),
    GatewayModule,
  ],
})
export class AppModule {}
