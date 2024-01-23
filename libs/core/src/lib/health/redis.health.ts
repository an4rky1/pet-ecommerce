import {
  HealthCheckService,
  DiskHealthIndicator,
  MemoryHealthIndicator,
  HealthIndicatorResult,
  TypeOrmHealthIndicator,
  HealthIndicator,
  Injectable,
} from '@nestjs/terminus';
import { Inject, Injectable as NgInjectable, Optional } from '@nestjs/common';
import { REDIS_MODULE_OPTIONS, RedisModuleOptions } from '@org/core';
import Redis from 'ioredis';

@Injectable()
export class RedisHealthIndicator extends HealthIndicator {
  constructor(
    private readonly health: HealthCheckService,
    @Optional() @Inject(REDIS_MODULE_OPTIONS) private readonly opts?: RedisModuleOptions,
  ) {
    super();
  }

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const url = this.opts?.url ?? 'redis://localhost:6379';
    const redis = new Redis(url, { lazyConnect: true, retryStrategy: () => null });
    try {
      await redis.connect();
      await redis.ping();
      await redis.disconnect();
      return this.getStatus(key, 'up');
    } catch (e) {
      await redis.disconnect();
      return this.getStatus(key, 'down', { error: (e as Error).message });
    }
  }
}
