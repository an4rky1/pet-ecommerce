import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { timeout, retry, catchError } from 'rxjs/operators';

export class GrpcTimeoutException extends Error {
  constructor(method: string) {
    super(`gRPC call to ${method} timed out`);
    this.name = 'GrpcTimeoutException';
  }
}

export class GrpcUnavailableException extends Error {
  constructor(service: string) {
    super(`gRPC service ${service} is unavailable`);
    this.name = 'GrpcUnavailableException';
  }
}

@Injectable()
export class GrpcInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const method = ctx.getHandler()?.name ?? 'unknown';
    const timeoutMs = 5000;

    return next.handle().pipe(
      timeout(timeoutMs),
      retry(2),
      catchError((error) => {
        if (error.name === 'TimeoutError') {
          return throwError(() => new GrpcTimeoutException(method));
        }

        if (error.code === 14) {
          return throwError(() => new GrpcUnavailableException(method));
        }

        return throwError(() => error);
      }),
    );
  }
}
