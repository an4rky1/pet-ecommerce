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
import { RedisHealthIndicator } from './redis.health';
import { KafkaHealthIndicator } from './kafka.health';

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly disk: DiskHealthIndicator,
    private readonly memory: MemoryHealthIndicator,
    private readonly options?: HealthModuleOptions,
    private readonly db?: TypeOrmHealthIndicator,
    private readonly redis?: RedisHealthIndicator,
    private readonly kafka?: KafkaHealthIndicator,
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

    if (this.options?.enableRedis && this.redis) {
      checks.push(() => this.redis.isHealthy('redis'));
    }

    if (this.options?.enableKafka && this.kafka) {
      checks.push(() => this.kafka.isHealthy('kafka'));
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
      () => this.disk.checkStorage('disk', { path: '/', thresholdPercent: 0.9 }),
      () => this.memory.checkHeap('memory_heap', this.options?.memoryThresholdMB ?? 150),
    ];

    if (this.options?.enableDb && this.db) {
      checks.push(() => this.db.pingCheck('database'));
    }

    if (this.options?.enableRedis && this.redis) {
      checks.push(() => this.redis.isHealthy('redis'));
    }

    if (this.options?.enableKafka && this.kafka) {
      checks.push(() => this.kafka.isHealthy('kafka'));
    }

    return this.health.check(checks);
  }

  @Get('live')
  @HealthCheck()
  async liveness(): Promise<HealthCheckResult> {
    return this.health.check([
      () => this.memory.checkHeap('memory_heap', this.options?.memoryThresholdMB ?? 150),
    ]);
  }
}
