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
import { GRPC, getEnvValue, getEnvArray, getEnvNum } from '@org/shared';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '../../.env',
      schema: gatewayEnvSchema,
    }),
    GraphQLGatewayModule.forRoot(),
    HttpModule.forRoot({ timeout: 5000, retries: 3 }),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      enableRedis: true,
      enableKafka: true,
      memoryThresholdMB: 200,
    }),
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
    RedisModule.forRoot({
      url: getEnvValue('REDIS_URL', 'redis://localhost:6379'),
      ttl: getEnvNum('REDIS_TTL', 3600),
      keyPrefix: 'gateway:',
    }),
    KafkaModule.forRoot({
      brokers: getEnvArray('KAFKA_BROKERS', ['localhost:9092']),
      clientId: 'api-gateway',
      groupId: 'api-gateway-group',
    }),
    GatewayModule,
  ],
})
export class AppModule {}
