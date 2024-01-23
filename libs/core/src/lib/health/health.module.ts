import { DynamicModule, Module } from '@nestjs/common';
import { TerminusModule, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { HealthController } from './health.controller';
import { RedisHealthIndicator } from './redis.health';
import { KafkaHealthIndicator } from './kafka.health';
import { HealthModuleOptions, HEALTH_MODULE_OPTIONS } from './health.interface';

@Module({})
export class HealthModule {
  static forRoot(options?: HealthModuleOptions): DynamicModule {
    const providers: unknown[] = [
      {
        provide: HEALTH_MODULE_OPTIONS,
        useValue: {
          enableDisk: options?.enableDisk ?? true,
          enableMemory: options?.enableMemory ?? true,
          memoryThresholdMB: options?.memoryThresholdMB ?? 150,
          enableDb: options?.enableDb ?? false,
          enableRedis: options?.enableRedis ?? false,
          enableKafka: options?.enableKafka ?? false,
          ...options,
        },
      },
    ];

    if (options?.enableRedis) {
      providers.push(RedisHealthIndicator);
    }

    if (options?.enableKafka) {
      providers.push(KafkaHealthIndicator);
    }

    if (options?.enableDb) {
      providers.push(TypeOrmHealthIndicator);
    }

    return {
      module: HealthModule,
      imports: [TerminusModule],
      controllers: [HealthController],
      providers,
      exports: [TerminusModule],
    };
  }
}
