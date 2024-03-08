import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { RedisService } from '@org/core';

@Injectable()
export class RateLimitInterceptor implements NestInterceptor {
  private readonly limit = 100;
  private readonly windowMs = 60_000;

  constructor(private readonly redisService: RedisService) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<unknown>> {
    const request = context.switchToHttp().getRequest();
    const key = this.getKey(request);

    const redisClient = this.redisService.getClient();
    const current = await redisClient.incr(key);
    if (current === 1) {
      await redisClient.pexpire(key, this.windowMs);
    }

    if (current > this.limit) {
      throw new HttpException(
        'Rate limit exceeded',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return next.handle();
  }

  private getKey(request: {
    headers?: Record<string, string>;
    ip?: string;
    path?: string;
  }): string {
    const ip = request.headers?.['x-forwarded-for'] ?? request.ip ?? 'unknown';
    const path = request.path ?? 'unknown';
    return `rate-limit:${ip}:${path}`;
  }
}
