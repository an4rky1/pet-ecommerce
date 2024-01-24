import { DynamicModule, Global, Injectable, Module, OnModuleDestroy } from '@nestjs/common';
import { Transport, GrpcOptions, ClientGrpc } from '@nestjs/microservices';
import { GrpcClientOptions, GrpcServerOptions, GRPC_CLIENT_OPTIONS, GRPC_SERVER_OPTIONS } from './grpc.interface';
import { ClientsModule, ClientProviderOptions } from '@nestjs/microservices';
import { Observable } from 'rxjs';

interface GrpcServiceMethods {
  [method: string]: (...args: unknown[]) => Observable<unknown>;
}

@Global()
@Injectable()
export class GrpcClientService implements OnModuleDestroy {
  private clients: Map<string, ClientGrpc> = new Map();

  registerClient(name: string, client: ClientGrpc): void {
    this.clients.set(name, client);
  }

  getService<T extends object>(name: string): T {
    const client = this.clients.get(name);
    if (!client) {
      throw new Error(`gRPC client "${name}" not initialized`);
    }
    return client.getService<T>(name);
  }

  onModuleDestroy(): void {
    this.clients.clear();
  }
}

export function buildGrpcServerOptions(options: GrpcServerOptions): GrpcOptions {
  return {
    transport: Transport.GRPC,
    options: {
      package: options.package,
      protoPath: options.protoPath,
      url: options.url,
      loader: options.loader,
    },
  };
}

@Module({})
export class GrpcModule {
  static forClient(options: GrpcClientOptions): DynamicModule {
    const clientOptions: ClientProviderOptions = {
      name: options.name,
      transport: Transport.GRPC,
      options: {
        package: options.package,
        protoPath: options.protoPath,
        url: options.url,
        loader: options.loader,
      },
    };

    return {
      module: GrpcModule,
      global: true,
      providers: [
        GrpcClientService,
        {
          provide: `GRPC_REGISTER_${options.name}`,
          useFactory: (svc: GrpcClientService, client: ClientGrpc) => {
            svc.registerClient(options.name, client);
          },
          inject: [GrpcClientService, options.name],
        },
        { provide: GRPC_CLIENT_OPTIONS, useValue: options },
      ],
      imports: [ClientsModule.register([clientOptions])],
      exports: [GrpcClientService, ClientsModule],
    };
  }

  static forServer(options: GrpcServerOptions): DynamicModule {
    return {
      module: GrpcModule,
      providers: [{ provide: GRPC_SERVER_OPTIONS, useValue: options }],
      exports: [GRPC_SERVER_OPTIONS],
    };
  }
}
