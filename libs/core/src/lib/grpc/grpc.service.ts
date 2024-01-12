import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable } from 'rxjs';

@Injectable()
export class GrpcClientService implements OnModuleDestroy {
  private client: ClientGrpc | null = null;

  setClient(client: ClientGrpc): void {
    this.client = client;
  }

  getService<T>(name: string): T {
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
    const svc = this.getService<Record<string, Function>>(service);
    if (!svc[method]) {
      throw new Error(`gRPC method "${method}" not found on service "${service}"`);
    }
    return svc[method](data);
  }

  onModuleDestroy(): void {
    this.client = null;
  }
}
