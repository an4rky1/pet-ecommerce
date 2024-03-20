import { Module } from '@nestjs/common';
import {
  ConfigModule,
  GrpcModule,
  DatabaseModule,
  RedisModule,
  HealthModule,
} from '@org/core';
import { OrgCartModule } from '@org/cart';
import { cartEnvSchema } from '../env.schema';
import { PORT, ENV, GRPC, getDatabaseUrl, getRedisConfig } from '@org/shared';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: cartEnvSchema }),
    DatabaseModule.forRoot({
      url: getDatabaseUrl('CART'),
      entities: [], // We'll use Redis primarily, but keep for potential future use
      synchronize: ENV.NODE_ENV === 'development',
      logging: false,
    }),
    GrpcModule.forServer({
      package: GRPC.CART_PACKAGE,
      protoPath: GRPC.CART_PROTO,
      url: `0.0.0.0:${PORT.GRPC_CART}`,
    }),
    GrpcModule.forClient({
      name: 'PRODUCT_SERVICE',
      package: GRPC.PRODUCT_PACKAGE,
      protoPath: GRPC.PRODUCT_PROTO,
      url: GRPC.PRODUCT_URL,
    }),
    RedisModule.forRoot(getRedisConfig('cart:')),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      enableRedis: true,
      enableKafka: true,
      memoryThresholdMB: ENV.HEALTH_MEMORY_THRESHOLD,
    }),
    OrgCartModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
