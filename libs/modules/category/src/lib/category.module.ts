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
import { ENV, SERVICE, getKafkaConfig } from '@org/shared';

import { CategoryEntity } from './infrastructure/persistence/entities/category.entity';
import { TypeOrmCategoryRepository } from './infrastructure/persistence/repositories/category.repository.impl';
import { CategoryMapper } from './infrastructure/persistence/mappers/category.mapper';
import { KafkaEventPublisher } from './infrastructure/messaging/kafka-event-publisher.impl';
import { KafkaEventListener } from './infrastructure/messaging/kafka-event-listener';
import { CategoryEventConsumer } from './infrastructure/messaging/category-event.consumer';

import {
  CreateCategoryHandler,
  UpdateCategoryHandler,
  GetCategoryByIdHandler,
} from './application/handlers';
import { CategoryGrpcController } from './presentation/grpc/category-grpc.controller';
import { ICategoryRepository, IDomainEventPublisher } from './domain/ports';

const CommandHandlers = [
  CreateCategoryHandler,
  UpdateCategoryHandler,
];

const QueryHandlers = [GetCategoryByIdHandler];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      CategoryEntity,
    ]),
    KafkaModule.forRoot(
      getKafkaConfig(SERVICE.CATEGORY, `${SERVICE.CATEGORY}-consumer`),
    ),
  ],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    { provide: ICategoryRepository, useClass: TypeOrmCategoryRepository },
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
    TypeOrmCategoryRepository,
    TypeOrmOutboxRepository,
    TypeOrmProcessedEventsRepository,
    CategoryMapper,
    KafkaEventPublisher,
    KafkaEventListener,
    CategoryEventConsumer,
  ],
  controllers: [CategoryRestController, CategoryGrpcController],
  exports: [ICategoryRepository, IDomainEventPublisher, CqrsModule],
})
export class OrgCategoryModule {}
