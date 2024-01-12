import { DynamicModule, Module } from '@nestjs/common';
import { ConfigService } from './config.service';
import { validateEnv } from './config.validator';
import { ConfigModuleOptions, CONFIG_MODULE_OPTIONS } from './config.interface';

@Module({})
export class ConfigModule {
  static forRoot(options?: ConfigModuleOptions): DynamicModule {
    const validatedConfig = validateEnv(
      options?.envFilePath,
      options?.schema,
    );

    return {
      module: ConfigModule,
      global: options?.isGlobal ?? true,
      providers: [
        {
          provide: ConfigService,
          useValue: new ConfigService(validatedConfig),
        },
        {
          provide: CONFIG_MODULE_OPTIONS,
          useValue: options,
        },
      ],
      exports: [ConfigService],
    };
  }

  static forFeature(schema: ConfigModuleOptions['schema']): DynamicModule {
    const validatedConfig = validateEnv(undefined, schema);

    return {
      module: ConfigModule,
      providers: [
        {
          provide: ConfigService,
          useValue: new ConfigService(validatedConfig),
        },
      ],
      exports: [ConfigService],
    };
  }
}
