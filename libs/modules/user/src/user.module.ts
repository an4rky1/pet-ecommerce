import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KafkaModule } from '@org/core';
import { ENV } from '@org/shared';

import { UserEntity } from './infrastructure/persistence/entities/user.entity';
import { ProfileEntity } from './infrastructure/persistence/entities/profile.entity';
import { UserSettingsEntity } from './infrastructure/persistence/entities/settings.entity';
import { TypeOrmUserRepository } from './infrastructure/persistence/repositories/user.repository.impl';
import { UserMapper } from './infrastructure/persistence/mappers/user.mapper';
import { KafkaEventPublisher } from './infrastructure/event-publisher/kafka-event-publisher.impl';
import { KafkaEventListener } from './infrastructure/event-publisher/kafka-event-listener';
import { UserEventConsumer } from './infrastructure/consumers/user-event.consumer';

import { CreateUserHandler, UpdateProfileHandler, UpdateSettingsHandler, DeactivateUserHandler, GetUserByIdHandler, ListUsersHandler } from './application/handlers';
import { IUserRepository, IDomainEventPublisher } from './domain/ports';
import { UserGrpcController } from './presentation/grpc/user-grpc.controller';
import { UserRestController } from './presentation/rest/user-rest.controller';

const CommandHandlers = [
  CreateUserHandler,
  UpdateProfileHandler,
  UpdateSettingsHandler,
  DeactivateUserHandler,
];

const QueryHandlers = [
  GetUserByIdHandler,
  ListUsersHandler,
];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([UserEntity, ProfileEntity, UserSettingsEntity]),
    KafkaModule.forRoot({
      brokers: ENV.KAFKA_BROKERS,
      clientId: 'user-service',
      consumer: {
        groupId: 'user-events-consumer',
      },
      dlq: { enabled: true },
      tracing: { enabled: true },
    }),
  ],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    { provide: IUserRepository, useClass: TypeOrmUserRepository },
    { provide: IDomainEventPublisher, useClass: KafkaEventPublisher },
    TypeOrmUserRepository,
    UserMapper,
    KafkaEventPublisher,
    KafkaEventListener,
    UserEventConsumer,
  ],
  controllers: [UserGrpcController, UserRestController],
  exports: [
    IUserRepository,
    IDomainEventPublisher,
    CqrsModule,
  ],
})
export class UserModule {}
