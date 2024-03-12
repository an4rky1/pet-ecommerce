import { Module } from '@nestjs/common';
import {
  ConfigModule,
  GrpcModule,
  DatabaseModule,
  RedisModule,
  HealthModule,
} from '@org/core';
import { CategoryModule } from '@org/category';
import { categoryEnvSchema } from '../env.schema';
import { PORT, ENV, GRPC, getDatabaseUrl, getRedisConfig } from '@org/shared';
import { CategoryEntity } from '@org/category';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '../../.env', schema: categoryEnvSchema }),
    DatabaseModule.forRoot({
      url: getDatabaseUrl('CATEGORY'),
      entities: [CategoryEntity],
      synchronize: ENV.NODE_ENV === 'development',
      logging: false,
    }),
    GrpcModule.forServer({
      package: GRPC.CATEGORY_PACKAGE,
      protoPath: GRPC.CATEGORY_PROTO,
      url: `0.0.0.0:${PORT.GRPC_CATEGORY}`,
    }),
    RedisModule.forRoot(getRedisConfig('category:')),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      enableRedis: true,
      enableKafka: true,
      memoryThresholdMB: ENV.HEALTH_MEMORY_THRESHOLD,
    }),
    CategoryModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
