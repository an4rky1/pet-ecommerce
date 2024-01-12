import { DynamicModule, Module } from '@nestjs/common';
import { MicroserviceModule, Transport } from '@nestjs/microservices';
import { GrpcServerModuleOptions, GRPC_SERVER_OPTIONS } from './grpc-server.interface';

@Module({})
export class GrpcServerModule {
  static forRoot(options: GrpcServerModuleOptions): DynamicModule {
    const transportOptions = {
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
      module: GrpcServerModule,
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
