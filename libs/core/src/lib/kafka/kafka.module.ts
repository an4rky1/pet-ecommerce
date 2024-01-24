import { DynamicModule, Module } from '@nestjs/common';
import { KafkaService } from './kafka.service';
import { KafkaModuleOptions, KAFKA_MODULE_OPTIONS } from './kafka.interface';

@Module({})
export class KafkaModule {
  static forRoot(options: KafkaModuleOptions): DynamicModule {
    return {
      module: KafkaModule,
      global: true,
      providers: [
        {
          provide: KAFKA_MODULE_OPTIONS,
          useValue: options,
        },
        {
          provide: KafkaService,
          useFactory: (opts: KafkaModuleOptions) => new KafkaService(opts),
          inject: [KAFKA_MODULE_OPTIONS],
        },
      ],
      exports: [KafkaService],
    };
  }
}
