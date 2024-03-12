import { Module } from '@nestjs/common';
import {
  ConfigModule,
  GrpcModule,
  DatabaseModule,
  RedisModule,
  HealthModule,
} from '@org/core';
import { ProductModule } from '@org/product';
import { productEnvSchema } from '../env.schema';
import { PORT, ENV, GRPC, getDatabaseUrl, getRedisConfig } from '@org/shared';
import { ProductEntity } from '@org/product';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: productEnvSchema }),
    DatabaseModule.forRoot({
      url: getDatabaseUrl('PRODUCT'),
      entities: [ProductEntity],
      synchronize: ENV.NODE_ENV === 'development',
      logging: false,
    }),
    GrpcModule.forServer({
      package: GRPC.PRODUCT_PACKAGE,
      protoPath: GRPC.PRODUCT_PROTO,
      url: `0.0.0.0:${PORT.GRPC_PRODUCT}`,
    }),
    RedisModule.forRoot(getRedisConfig('product:')),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      enableRedis: true,
      enableKafka: true,
      memoryThresholdMB: ENV.HEALTH_MEMORY_THRESHOLD,
    }),
    ProductModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
