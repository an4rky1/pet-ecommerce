import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  TooManyRequestsException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import Redis from 'ioredis';

@Injectable()
export class RateLimitInterceptor implements NestInterceptor {
  constructor(
    private readonly redisClient: Redis,
    private readonly limit: number = 100,
    private readonly windowMs: number = 60_000,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<unknown>> {
    const request = context.switchToHttp().getRequest();
    const key = this.getKey(request);

    const current = await this.redisClient.incr(key);
    if (current === 1) {
      await this.redisClient.pexpire(key, this.windowMs);
    }

    if (current > this.limit) {
      throw new TooManyRequestsException('Rate limit exceeded');
    }

    return next.handle();
  }

  private getKey(request: Record<string, unknown>): string {
    const ip = (request.headers?.['x-forwarded-for'] ?? request.ip ?? 'unknown') as string;
    return `rate-limit:${ip}:${(request as Record<string, string>).path}`;
  }
}
