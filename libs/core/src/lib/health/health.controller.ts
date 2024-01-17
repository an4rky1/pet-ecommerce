import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  DiskHealthIndicator,
  MemoryHealthIndicator,
  HealthCheckResult,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import type { HealthModuleOptions } from './health.interface';

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly disk: DiskHealthIndicator,
    private readonly memory: MemoryHealthIndicator,
    private readonly options: HealthModuleOptions,
  ) {}

  @Get()
  @HealthCheck()
  async check(): Promise<HealthCheckResult> {
    const checks: Array<() => Promise<HealthIndicatorResult>> = [];

    if (this.options.enableDisk) {
      checks.push(() => this.disk.checkStorage('disk', { path: '/', thresholdPercent: 0.9 }));
    }

    if (this.options.enableMemory) {
      checks.push(() =>
        this.memory.checkHeap('memory_heap', this.options.memoryThresholdMB ?? 150),
      );
    }

    if (checks.length === 0) {
      const result: HealthIndicatorResult = {
        app: { status: 'up' },
      } as HealthIndicatorResult;
      return this.health.check([
        () => Promise.resolve({ status: 'ok' as const } satisfies HealthIndicatorResult),
      ]);
    }

    return this.health.check(checks);
  }
}
