import { DynamicModule, Module, Logger } from '@nestjs/common';
import { DatabaseModuleOptions, DATABASE_MODULE_OPTIONS, DATABASE_DATA_SOURCE } from './database.interface';
import { TypeOrmDatabaseModule } from './typeorm/typeorm-database.module';
import { DrizzleDatabaseModule } from './drizzle/drizzle-database.module';

const logger = new Logger('DatabaseModule');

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

    if (options.type === 'typeorm') {
      return TypeOrmDatabaseModule.forRoot(options);
    }

    return DrizzleDatabaseModule.forRoot(options);
  }
}
