import { DynamicModule, Module } from '@nestjs/common';
import { ClientsModule, MicroserviceModule, Transport, ClientProviderOptions } from '@nestjs/microservices';
import { GrpcClientService } from './grpc.service';
import { GrpcClientOptions, GrpcServerOptions, GRPC_CLIENT_OPTIONS, GRPC_SERVER_OPTIONS } from './grpc.interface';

const defaultLoader = {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
};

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
        loader: options.loader ?? defaultLoader,
      },
    };

    return {
      module: GrpcModule,
      imports: [ClientsModule.register([clientOptions])],
      providers: [
        {
          provide: GrpcClientService,
          useFactory: (client: ClientProviderOptions) => {
            const service = new GrpcClientService();
            return service;
          },
          inject: [options.name],
        },
        {
          provide: GRPC_CLIENT_OPTIONS,
          useValue: options,
        },
      ],
      exports: [GrpcClientService, ClientsModule],
    };
  }

  static forServer(options: GrpcServerOptions): DynamicModule {
    const transportOptions = {
      transport: Transport.GRPC,
      options: {
        package: options.package,
        protoPath: options.protoPath,
        url: options.url,
        loader: options.loader ?? defaultLoader,
      },
    };

    return {
      module: GrpcModule,
      imports: [MicroserviceModule.register(transportOptions)],
      providers: [
        {
          provide: GRPC_SERVER_OPTIONS,
          useValue: options,
        },
      ],
      exports: [MicroserviceModule],
    };
  }
}
