import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  DiskHealthIndicator,
  MemoryHealthIndicator,
  HealthCheckResult,
  HealthIndicatorResult,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import type { HealthModuleOptions } from './health.interface';

function noopIndicator(): Promise<HealthIndicatorResult> {
  return Promise.resolve({
    noop: { status: 'up' },
  });
}

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly disk: DiskHealthIndicator,
    private readonly memory: MemoryHealthIndicator,
    private readonly db?: TypeOrmHealthIndicator,
    private readonly options?: HealthModuleOptions,
  ) {}

  @Get()
  @HealthCheck()
  async check(): Promise<HealthCheckResult> {
    const checks: Array<() => Promise<HealthIndicatorResult>> = [];

    if (this.options?.enableDisk) {
      checks.push(() => this.disk.checkStorage('disk', { path: '/', thresholdPercent: 0.9 }));
    }

    if (this.options?.enableMemory) {
      checks.push(() =>
        this.memory.checkHeap('memory_heap', this.options.memoryThresholdMB ?? 150),
      );
    }

    if (this.options?.enableDb && this.db) {
      checks.push(() => this.db.pingCheck('database'));
    }

    if (checks.length === 0) {
      checks.push(noopIndicator);
    }

    return this.health.check(checks);
  }

  @Get('ready')
  @HealthCheck()
  async readiness(): Promise<HealthCheckResult> {
    return this.health.check([
      () => this.disk.checkStorage('disk', { path: '/', thresholdPercent: 0.9 }),
      () => this.memory.checkHeap('memory_heap', this.options?.memoryThresholdMB ?? 150),
      ...(this.options?.enableDb && this.db ? [() => this.db.pingCheck('database')] : []),
    ]);
  }
}
