import { DynamicModule, Module, Provider } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KafkaService, CommandBus, QueryBus, EventBus, IEventPublisher } from '@org/core';
import { UserEntity, ProfileEntity, UserSettingsEntity } from './infrastructure/entities';
import { UserController } from './presentation/controllers/user.controller';
import { UserGrpcController } from './presentation/grpc/user.grpc.controller';
import { UserResolver } from './presentation/resolvers/user.resolver';
import { UserMapper } from './infrastructure/mappers/user.mapper';
import { UserRepository } from './infrastructure/repositories/user.repository.impl';
import { ProfileRepository } from './infrastructure/repositories/profile.repository.impl';
import { SettingsRepository } from './infrastructure/repositories/settings.repository.impl';
import {
  UpdateUserCommandHandler,
  DeleteUserCommandHandler,
  UpdateProfileCommandHandler,
  UpdateSettingsCommandHandler,
  GetUserByIdQueryHandler,
  GetUserByEmailQueryHandler,
  ListUsersQueryHandler,
  GetProfileByUserIdQueryHandler,
  GetSettingsByUserIdQueryHandler,
} from './application/handlers';

export interface UserModuleConfig {
  enableEvents?: boolean;
}

@Module({})
export class UserCqrsModule {
  static forRoot(config: UserModuleConfig = {}): DynamicModule {
    const eventPublisher: Provider = {
      provide: IEventPublisher,
      useFactory: (kafka: KafkaService) => {
        return config.enableEvents
          ? { publish: (event: any) => kafka.emit(event.type ?? 'unknown', event) }
          : { publish: async () => {} };
      },
      inject: [KafkaService],
    };

    const cqrsProviders: Provider[] = [
      CommandBus,
      QueryBus,
      EventBus,
      eventPublisher,
      UpdateUserCommandHandler,
      DeleteUserCommandHandler,
      UpdateProfileCommandHandler,
      UpdateSettingsCommandHandler,
      GetUserByIdQueryHandler,
      GetUserByEmailQueryHandler,
      ListUsersQueryHandler,
      GetProfileByUserIdQueryHandler,
      GetSettingsByUserIdQueryHandler,
    ];

    return {
      module: UserCqrsModule,
      imports: [TypeOrmModule.forFeature([UserEntity, ProfileEntity, UserSettingsEntity])],
      controllers: [UserController, UserGrpcController],
      providers: [UserMapper, UserRepository, ProfileRepository, SettingsRepository, ...cqrsProviders],
      exports: [CommandBus, QueryBus, EventBus, UserMapper],
    };
  }
}
