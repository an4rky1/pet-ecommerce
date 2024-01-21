import { DynamicModule, Module } from '@nestjs/common';
import { TerminusModule, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { HealthController } from './health.controller';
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
          ...options,
        },
      },
    ];

    const exports: unknown[] = [TerminusModule];

    if (options?.enableDb) {
      providers.push(TypeOrmHealthIndicator);
    }

    return {
      module: HealthModule,
      imports: [TerminusModule],
      controllers: [HealthController],
      providers,
      exports,
    };
  }
}
