import { DynamicModule, Module } from '@nestjs/common';
import { KafkaService } from '@org/core';
import { UserService } from './application/services/user.service';
import { ProfileService } from './application/services/profile.service';
import { SettingsService } from './application/services/settings.service';
import { UserController } from './presentation/controllers/user.controller';
import { UserGrpcController } from './presentation/grpc/user.grpc.controller';
import { UserResolver } from './presentation/resolvers/user.resolver';
import { UserMapper } from './infrastructure/mappers/user.mapper';
import { UserRepository } from './infrastructure/repositories/user.repository';

export interface UserModuleConfig {
  enableEvents?: boolean;
}

@Module({})
export class UserModule {
  static forRoot(config?: UserModuleConfig): DynamicModule {
    const enableEvents = config?.enableEvents ?? false;

    const eventProvider = enableEvents
      ? {
          provide: 'USER_EVENT_EMITTER',
          useFactory: (kafka: KafkaService) => {
            return (topic: string, data: Record<string, unknown>) =>
              kafka.emit(topic, data);
          },
          inject: [KafkaService],
        }
      : {
          provide: 'USER_EVENT_EMITTER',
          useValue: undefined,
        };

    return {
      module: UserModule,
      controllers: [UserController, UserGrpcController],
      providers: [
        {
          provide: UserService,
          useFactory: (
            emitter: (
              topic: string,
              data: Record<string, unknown>
            ) => Promise<void>
          ) => new UserService(emitter),
          inject: ['USER_EVENT_EMITTER'],
        },
        ProfileService,
        SettingsService,
        UserResolver,
        UserMapper,
        UserRepository,
        eventProvider,
      ],
      exports: [UserService, ProfileService, SettingsService],
    };
  }
}
