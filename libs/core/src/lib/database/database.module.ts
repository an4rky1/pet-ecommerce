import { DynamicModule, Module, Logger } from '@nestjs/common';
import { TypeOrmModule, TypeOrmModuleAsyncOptions } from '@nestjs/typeorm';
import { DatabaseModuleOptions, DATABASE_MODULE_OPTIONS, DATABASE_DATA_SOURCE } from './database.interface';
import { DrizzleDatabaseModule } from './drizzle/drizzle-database.module';

const logger = new Logger('DatabaseModule');

export interface DatabaseModuleAsyncOptions {
  useFactory: (...args: any[]) => DatabaseModuleOptions | undefined;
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

    return this.buildTypeOrmModule(options);
  }

  static forRootAsync(asyncOptions: DatabaseModuleAsyncOptions): DynamicModule {
    const typeOrmAsync: TypeOrmModuleAsyncOptions = {
      useFactory: (...args: any[]) => {
        const options = asyncOptions.useFactory(...args);
        if (!options?.url) {
          logger.warn('No database URL provided, skipping database connection');
          return undefined as any;
        }
        return {
          type: 'postgres',
          url: options.url,
          entities: options.entities ?? [],
          synchronize: options.synchronize ?? false,
          logging: options.logging ?? false,
          extra: { max: options.poolSize ?? 10 },
        };
      },
      inject: asyncOptions.inject ?? [],
      imports: asyncOptions.imports ?? [],
    };

    return {
      module: DatabaseModule,
      imports: [TypeOrmModule.forRootAsync(typeOrmAsync)],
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

  private static buildTypeOrmModule(options: DatabaseModuleOptions): DynamicModule {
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
        }),
      ],
      providers: [
        { provide: DATABASE_MODULE_OPTIONS, useValue: options },
        { provide: DATABASE_DATA_SOURCE, useValue: null },
      ],
      exports: [TypeOrmModule, DATABASE_DATA_SOURCE],
    };
  }
}
