import { Global, Injectable, OnModuleDestroy } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable } from 'rxjs';

interface GrpcServiceMethods {
  [method: string]: (...args: unknown[]) => Observable<unknown>;
}

@Injectable()
export class GrpcClientService implements OnModuleDestroy {
  private client: ClientGrpc | null = null;

  setClient(client: ClientGrpc): void {
    this.client = client;
  }

  getService<T extends object>(name: string): T {
    if (!this.client) {
      throw new Error('gRPC client not initialized. Call setClient() first.');
    }
    return this.client.getService<T>(name);
  }

  send<TRequest, TResponse>(
    service: string,
    method: string,
    data: TRequest,
  ): Observable<TResponse> {
    const svc = this.getService<GrpcServiceMethods>(service);
    const handler = svc[method];
    if (!handler) {
      throw new Error(`gRPC method "${method}" not found on service "${service}"`);
    }
    return handler(data) as Observable<TResponse>;
  }

  onModuleDestroy(): void {
    this.client = null;
  }
}
