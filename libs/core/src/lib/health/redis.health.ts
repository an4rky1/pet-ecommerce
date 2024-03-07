import { Injectable, Inject, Optional } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult } from '@nestjs/terminus';
import {
  REDIS_MODULE_OPTIONS,
  type RedisModuleOptions,
} from '../redis/redis.interface';
import Redis from 'ioredis';

@Injectable()
export class RedisHealthIndicator extends HealthIndicator {
  constructor(
    @Optional()
    @Inject(REDIS_MODULE_OPTIONS)
    private readonly opts?: RedisModuleOptions,
  ) {
    super();
  }

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const url = this.opts?.url ?? 'redis://localhost:6379';
    const redis = new Redis(url, {
      lazyConnect: true,
      retryStrategy: () => null,
    });
    try {
      await redis.connect();
      await redis.ping();
      redis.disconnect();
      return this.getStatus(key, true);
    } catch (e) {
      redis.disconnect();
      return this.getStatus(key, false, { error: (e as Error).message });
    }
  }
}
