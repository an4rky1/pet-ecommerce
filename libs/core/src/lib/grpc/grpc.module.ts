import { DynamicModule, Module } from '@nestjs/common';
import { Transport, GrpcOptions } from '@nestjs/microservices';
import { GrpcClientOptions, GrpcServerOptions, GRPC_CLIENT_OPTIONS, GRPC_SERVER_OPTIONS } from './grpc.interface';
import { GrpcClientService } from './grpc.service';
import { ClientsModule, ClientProviderOptions } from '@nestjs/microservices';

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
      imports: [ClientsModule.register([clientOptions])],
      providers: [
        {
          provide: GrpcClientService,
          useFactory: () => new GrpcClientService(),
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
    return {
      module: GrpcModule,
      providers: [
        {
          provide: GRPC_SERVER_OPTIONS,
          useValue: options,
        },
      ],
      exports: [GRPC_SERVER_OPTIONS],
    };
  }
}
