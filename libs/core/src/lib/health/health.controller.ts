import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  DiskHealthIndicator,
  MemoryHealthIndicator,
  HealthCheckResult,
} from '@nestjs/terminus';
import { HEALTH_MODULE_OPTIONS, HealthModuleOptions } from './health.interface';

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
  check(): Promise<HealthCheckResult> {
    const checks = [];

    if (this.options.enableDisk) {
      checks.push(() => this.disk.checkStorage({ path: '/', thresholdPercent: 0.9 }));
    }

    if (this.options.enableMemory) {
      checks.push(() =>
        this.memory.checkHeap('memory_heap', this.options.memoryThresholdMB ?? 150),
      );
    }

    if (checks.length === 0) {
      checks.push(() => Promise.resolve({ status: 'ok', info: { app: { status: 'up' } } }));
    }

    return this.health.check(checks);
  }
}
