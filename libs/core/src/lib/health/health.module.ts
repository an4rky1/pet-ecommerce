import { DynamicModule, Module, Provider } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health.controller';
import { RedisHealthIndicator } from './redis.health';
import { KafkaHealthIndicator } from './kafka.health';
import { HealthModuleOptions, HEALTH_MODULE_OPTIONS } from './health.interface';

@Module({})
export class HealthModule {
  static forRoot(options?: HealthModuleOptions): DynamicModule {
    const providers: Provider[] = [
      {
        provide: HEALTH_MODULE_OPTIONS,
        useValue: {
          enableDisk: options?.enableDisk ?? true,
          enableMemory: options?.enableMemory ?? true,
          memoryThresholdMB: options?.memoryThresholdMB ?? 150,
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

    return {
      module: HealthModule,
      imports: [TerminusModule],
      controllers: [HealthController],
      providers,
      exports: [TerminusModule],
    };
  }
}
