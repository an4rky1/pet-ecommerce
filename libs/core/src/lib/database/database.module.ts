import { DynamicModule, Module, Logger } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  DatabaseModuleOptions,
  DATABASE_MODULE_OPTIONS,
  DATABASE_DATA_SOURCE,
} from './database.interface';

const logger = new Logger('DatabaseModule');

export interface DatabaseModuleAsyncOptions {
  useFactory: (...args: any[]) => DatabaseModuleOptions;
  inject?: any[];
  imports?: any[];
}

@Module({})
export class DatabaseModule {
  static forRoot(options?: DatabaseModuleOptions): DynamicModule {
    if (!options?.url) {
      logger.warn('No database URL provided, skipping database connection');
      return {
        module: DatabaseModule,
        providers: [
          { provide: DATABASE_MODULE_OPTIONS, useValue: options },
          { provide: DATABASE_DATA_SOURCE, useValue: null },
        ],
        exports: [DATABASE_DATA_SOURCE],
      };
    }

    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          url: options.url,
          entities: options.entities ?? [],
          synchronize: options.synchronize ?? false,
          logging: options.logging ?? false,
          extra: { max: options.poolSize ?? 10 },
          retryAttempts: 0,
        }),
      ],
      providers: [
        { provide: DATABASE_MODULE_OPTIONS, useValue: options },
        { provide: DATABASE_DATA_SOURCE, useValue: null },
      ],
      exports: [TypeOrmModule, DATABASE_DATA_SOURCE],
    };
  }

  static forRootAsync(asyncOptions: DatabaseModuleAsyncOptions): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRootAsync({
          useFactory: (...args: any[]) => {
            const options = asyncOptions.useFactory(...args);
            if (!options?.url) {
              logger.warn(
                'No database URL provided, skipping database connection',
              );
              return {
                type: 'postgres' as const,
                url: '',
                entities: [],
                synchronize: false,
                logging: false,
                extra: { max: 10 },
                retryAttempts: 0,
              };
            }
            return {
              type: 'postgres' as const,
              url: options.url,
              entities: options.entities ?? [],
              synchronize: options.synchronize ?? false,
              logging: options.logging ?? false,
              extra: { max: options.poolSize ?? 10 },
              retryAttempts: 0,
            };
          },
          inject: asyncOptions.inject ?? [],
          imports: asyncOptions.imports ?? [],
        }),
      ],
      providers: [
        {
          provide: DATABASE_MODULE_OPTIONS,
          useFactory: (...args: any[]) => asyncOptions.useFactory(...args),
          inject: asyncOptions.inject ?? [],
        },
        { provide: DATABASE_DATA_SOURCE, useValue: null },
      ],
      exports: [TypeOrmModule, DATABASE_DATA_SOURCE],
    };
  }
}
