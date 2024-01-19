import { DynamicModule, Module } from '@nestjs/common';
import { DatabaseModuleOptions } from './database.interface';
import { TypeOrmDatabaseModule } from './typeorm/typeorm-database.module';
import { DrizzleDatabaseModule } from './drizzle/drizzle-database.module';

@Module({})
export class DatabaseModule {
  static forRoot(options: DatabaseModuleOptions): DynamicModule {
    if (options.type === 'typeorm') {
      return TypeOrmDatabaseModule.forRoot(options);
    }

    return DrizzleDatabaseModule.forRoot(options);
  }
}
