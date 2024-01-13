import { DynamicModule, Module } from '@nestjs/common';
import { RedisService } from './redis.service';
import { RedisModuleOptions, REDIS_MODULE_OPTIONS } from './redis.interface';

@Module({})
export class RedisModule {
  static forRoot(options: RedisModuleOptions): DynamicModule {
    return {
      module: RedisModule,
      global: true,
      providers: [
        {
          provide: REDIS_MODULE_OPTIONS,
          useValue: options,
        },
        {
          provide: RedisService,
          useFactory: (opts: RedisModuleOptions) =>
            new RedisService({
              url: opts.url,
              keyPrefix: opts.keyPrefix,
            }),
          inject: [REDIS_MODULE_OPTIONS],
        },
      ],
      exports: [RedisService],
    };
  }
}
