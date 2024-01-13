import { DynamicModule, Module } from '@nestjs/common';
import { HttpService } from './http.service';
import { HttpModuleOptions, HTTP_MODULE_OPTIONS } from './http.interface';

@Module({})
export class HttpModule {
  static forRoot(options?: HttpModuleOptions): DynamicModule {
    return {
      module: HttpModule,
      global: true,
      providers: [
        {
          provide: HTTP_MODULE_OPTIONS,
          useValue: options,
        },
        {
          provide: HttpService,
          useFactory: (opts: HttpModuleOptions) => new HttpService(opts),
          inject: [HTTP_MODULE_OPTIONS],
        },
      ],
      exports: [HttpService],
    };
  }
}
