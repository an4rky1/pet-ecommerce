import { DynamicModule, Module } from '@nestjs/common';
import { ClientsModule, Transport, ClientProviderOptions } from '@nestjs/microservices';
import { GrpcClientService } from './grpc-client.service';
import { GrpcClientModuleOptions, GRPC_CLIENT_OPTIONS } from './grpc-client.interface';

@Module({})
export class GrpcClientModule {
  static forRoot(options: GrpcClientModuleOptions): DynamicModule {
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
      module: GrpcClientModule,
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

  static forFeature(options: GrpcClientModuleOptions): DynamicModule {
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
      module: GrpcClientModule,
      imports: [ClientsModule.register([clientOptions])],
      exports: [ClientsModule],
    };
  }
}
