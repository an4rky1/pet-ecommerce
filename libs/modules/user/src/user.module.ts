import { DynamicModule, Module, Provider } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KafkaService, CommandBus, QueryBus, EventBus, IEventPublisher, KafkaEventPublisher } from '@org/core';
import { UserEntity, ProfileEntity, UserSettingsEntity } from './infrastructure/entities';
import { UserController } from './presentation/controllers/user.controller';
import { UserGrpcController } from './presentation/grpc/user.grpc.controller';
import { UserResolver } from './presentation/resolvers/user.resolver';
import { UserMapper } from './infrastructure/mappers/user.mapper';
import { UserRepository } from './infrastructure/repositories/user.repository.impl';
import { ProfileRepository } from './infrastructure/repositories/profile.repository.impl';
import { SettingsRepository } from './infrastructure/repositories/settings.repository.impl';
import { UserService } from './application/services/user.service';
import { ProfileService } from './application/services/profile.service';
import { SettingsService } from './application/services/settings.service';
import { IUserRepository, IProfileRepository, ISettingsRepository } from './domain/ports';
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
export class UserModule {
  static forRoot(config: UserModuleConfig = {}): DynamicModule {
    const eventPublisher: Provider = {
      provide: IEventPublisher,
      useClass: config.enableEvents ? KafkaEventPublisher : NoopEventPublisher,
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
      module: UserModule,
      imports: [TypeOrmModule.forFeature([UserEntity, ProfileEntity, UserSettingsEntity])],
      controllers: [UserController, UserGrpcController],
      providers: [
        UserMapper,
        UserService,
        ProfileService,
        SettingsService,
        { provide: IUserRepository, useClass: UserRepository },
        { provide: IProfileRepository, useClass: ProfileRepository },
        { provide: ISettingsRepository, useClass: SettingsRepository },
        ...cqrsProviders,
      ],
      exports: [CommandBus, QueryBus, EventBus, UserMapper],
    };
  }
}

class NoopEventPublisher implements IEventPublisher {
  async publish(_event: Record<string, unknown>): Promise<void> {
    // no-op
  }
}
