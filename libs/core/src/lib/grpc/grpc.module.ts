import { DynamicModule, Module } from '@nestjs/common';
import { ClientsModule, Transport, ClientProviderOptions } from '@nestjs/microservices';
import { GrpcClientService } from './grpc.service';
import { GrpcModuleOptions, GRPC_CLIENT_OPTIONS } from './grpc.interface';

@Module({})
export class GrpcModule {
  static forRoot(options: GrpcModuleOptions): DynamicModule {
    const clientOptions: ClientProviderOptions = {
      name: options.name,
      transport: Transport.GRPC,
      options: {
        package: options.package,
        protoPath: options.protoPath,
        url: options.url,
        loader: options.loader ?? {
          keepCase: true,
          longs: String,
          enums: String,
          defaults: true,
          oneofs: true,
        },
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

  static forFeature(options: GrpcModuleOptions): DynamicModule {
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
      exports: [ClientsModule],
    };
  }
}
