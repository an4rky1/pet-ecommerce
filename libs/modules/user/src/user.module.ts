import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  KafkaModule,
  IOutboxRepository,
  IProcessedEventsRepository,
  OutboxProcessor,
  KafkaProducerService,
} from '@org/core';
import { ENV } from '@org/shared';

import { UserEntity } from './infrastructure/persistence/entities/user.entity';
import { ProfileEntity } from './infrastructure/persistence/entities/profile.entity';
import { UserSettingsEntity } from './infrastructure/persistence/entities/user-settings.entity';
import { OutboxEventEntity } from './infrastructure/persistence/entities/outbox.entity';
import { ProcessedEventEntity } from './infrastructure/persistence/entities/processed-event.entity';
import { TypeOrmUserRepository } from './infrastructure/persistence/repositories/user.repository.impl';
import { TypeOrmOutboxRepository } from './infrastructure/persistence/repositories/outbox.repository.impl';
import { TypeOrmProcessedEventsRepository } from './infrastructure/persistence/repositories/processed-events.repository.impl';
import { UserMapper } from './infrastructure/persistence/mappers/user.mapper';
import { KafkaEventPublisher } from './infrastructure/messaging/kafka-event-publisher.impl';
import { KafkaEventListener } from './infrastructure/messaging/kafka-event-listener';
import { UserEventConsumer } from './infrastructure/messaging/user-event.consumer';

import {
  CreateUserHandler,
  UpdateProfileHandler,
  UpdateSettingsHandler,
  DeactivateUserHandler,
  GetUserByIdHandler,
  ListUsersHandler,
} from './application/handlers';
import { IUserRepository, IDomainEventPublisher } from './domain/ports';
import { UserGrpcController } from './presentation/grpc/user-grpc.controller';
import { UserRestController } from './presentation/rest/user-rest.controller';

const CommandHandlers = [
  CreateUserHandler,
  UpdateProfileHandler,
  UpdateSettingsHandler,
  DeactivateUserHandler,
];

const QueryHandlers = [GetUserByIdHandler, ListUsersHandler];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      UserEntity,
      ProfileEntity,
      UserSettingsEntity,
      OutboxEventEntity,
      ProcessedEventEntity,
    ]),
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
    { provide: IOutboxRepository, useClass: TypeOrmOutboxRepository },
    {
      provide: IProcessedEventsRepository,
      useClass: TypeOrmProcessedEventsRepository,
    },
    {
      provide: OutboxProcessor,
      useFactory: (
        repository: IOutboxRepository,
        producer: KafkaProducerService,
      ) => new OutboxProcessor(repository, producer),
      inject: [IOutboxRepository, KafkaProducerService],
    },
    TypeOrmUserRepository,
    TypeOrmOutboxRepository,
    TypeOrmProcessedEventsRepository,
    UserMapper,
    KafkaEventPublisher,
    KafkaEventListener,
    UserEventConsumer,
  ],
  controllers: [UserGrpcController, UserRestController],
  exports: [IUserRepository, IDomainEventPublisher, CqrsModule],
})
export class UserModule {}
