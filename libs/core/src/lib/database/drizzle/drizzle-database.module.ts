import { DynamicModule, Module } from '@nestjs/common';
import {
  DatabaseModuleOptions,
  DATABASE_MODULE_OPTIONS,
  DATABASE_DATA_SOURCE,
} from '../database.interface';

@Module({})
export class DrizzleDatabaseModule {
  static forRoot(options: DatabaseModuleOptions): DynamicModule {
    return {
      module: DrizzleDatabaseModule,
      providers: [
        {
          provide: DATABASE_MODULE_OPTIONS,
          useValue: options,
        },
        {
          provide: DATABASE_DATA_SOURCE,
          useValue: options.url,
        },
      ],
      exports: [DATABASE_DATA_SOURCE],
    };
  }
}
