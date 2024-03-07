import { Controller, Get, Optional, Inject } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  DiskHealthIndicator,
  MemoryHealthIndicator,
  HealthCheckResult,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import {
  HEALTH_MODULE_OPTIONS,
  type HealthModuleOptions,
} from './health.interface';
import { RedisHealthIndicator } from './redis.health';
import { KafkaHealthIndicator } from './kafka.health';

@Controller('health')
export class HealthController {
  private readonly opts: HealthModuleOptions;

  constructor(
    private readonly health: HealthCheckService,
    private readonly disk: DiskHealthIndicator,
    private readonly memory: MemoryHealthIndicator,
    @Optional() private readonly redis?: RedisHealthIndicator,
    @Optional() private readonly kafka?: KafkaHealthIndicator,
    @Optional()
    @Inject(HEALTH_MODULE_OPTIONS)
    options?: HealthModuleOptions,
  ) {
    this.opts = options ?? { memoryThresholdMB: 150 };
  }

  @Get()
  @HealthCheck()
  async check(): Promise<HealthCheckResult> {
    const checks: Array<() => Promise<HealthIndicatorResult>> = [];

    if (this.opts?.enableDisk) {
      checks.push(() =>
        this.disk.checkStorage('disk', { path: '/', thresholdPercent: 0.9 }),
      );
    }

    if (this.opts?.enableMemory) {
      checks.push(() =>
        this.memory.checkHeap(
          'memory_heap',
          this.opts.memoryThresholdMB ?? 150,
        ),
      );
    }

    if (this.opts?.enableRedis && this.redis) {
      checks.push(() => this.redis!.isHealthy('redis'));
    }

    if (this.opts?.enableKafka && this.kafka) {
      checks.push(() => this.kafka!.isHealthy('kafka'));
    }

    if (checks.length === 0) {
      checks.push(() => Promise.resolve({ app: { status: 'up' } }));
    }

    return this.health.check(checks);
  }

  @Get('ready')
  @HealthCheck()
  async readiness(): Promise<HealthCheckResult> {
    const checks: Array<() => Promise<HealthIndicatorResult>> = [
      () =>
        this.disk.checkStorage('disk', { path: '/', thresholdPercent: 0.9 }),
      () =>
        this.memory.checkHeap(
          'memory_heap',
          this.opts?.memoryThresholdMB ?? 150,
        ),
    ];

    if (this.opts?.enableRedis && this.redis) {
      checks.push(() => this.redis!.isHealthy('redis'));
    }

    if (this.opts?.enableKafka && this.kafka) {
      checks.push(() => this.kafka!.isHealthy('kafka'));
    }

    return this.health.check(checks);
  }

  @Get('live')
  @HealthCheck()
  async liveness(): Promise<HealthCheckResult> {
    return this.health.check([
      () =>
        this.memory.checkHeap(
          'memory_heap',
          this.opts?.memoryThresholdMB ?? 150,
        ),
    ]);
  }
}
