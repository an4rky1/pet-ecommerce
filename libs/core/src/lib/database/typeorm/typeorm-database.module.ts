import { DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import {
  DatabaseModuleOptions,
  DATABASE_MODULE_OPTIONS,
  DATABASE_DATA_SOURCE,
} from '../database.interface';

@Module({})
export class TypeOrmDatabaseModule {
  static forRoot(options: DatabaseModuleOptions): DynamicModule {
    const typeOrmOptions: TypeOrmModuleOptions = {
      type: 'postgres',
      url: options.url,
      entities: options.entities ?? [],
      synchronize: options.synchronize ?? false,
      logging: options.logging ?? false,
      extra: {
        max: options.poolSize ?? 10,
      },
    };

    return {
      module: TypeOrmDatabaseModule,
      imports: [TypeOrmModule.forRoot(typeOrmOptions)],
      providers: [
        {
          provide: DATABASE_MODULE_OPTIONS,
          useValue: options,
        },
        {
          provide: DATABASE_DATA_SOURCE,
          useFactory: (dataSource: DataSource) => dataSource,
          inject: [DataSource],
        },
      ],
      exports: [TypeOrmModule, DATABASE_DATA_SOURCE],
    };
  }
}
