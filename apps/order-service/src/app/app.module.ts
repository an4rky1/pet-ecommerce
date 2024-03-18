import { Module } from '@nestjs/common';
import {
  ConfigModule,
  GrpcModule,
  DatabaseModule,
  RedisModule,
  HealthModule,
  CryptoModule,
} from '@org/core';
import { OrderModule } from '@org/order';
import { orderEnvSchema } from '../env.schema';
import {
  PORT,
  ENV,
  GRPC,
  getDatabaseUrl,
  getRedisConfig,
  getKafkaConfig,
} from '@org/shared';
import {
  OrderEntity,
  OrderItemEntity,
} from '@org/order';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: orderEnvSchema }),
    DatabaseModule.forRoot({
      url: getDatabaseUrl('ORDER'),
      entities: [OrderEntity, OrderItemEntity],
      synchronize: ENV.NODE_ENV === 'development',
      logging: false,
    }),
    GrpcModule.forServer({
      package: GRPC.ORDER_PACKAGE,
      protoPath: GRPC.ORDER_PROTO,
      url: `0.0.0.0:${PORT.GRPC_ORDER}`,
    }),
    RedisModule.forRoot(getRedisConfig('order:')),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      enableRedis: true,
      enableKafka: true,
      memoryThresholdMB: ENV.HEALTH_MEMORY_THRESHOLD,
    }),
    OrderModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}