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

import { ProductEntity } from './infrastructure/persistence/entities/product.entity';
import { TypeOrmProductRepository } from './infrastructure/persistence/repositories/product.repository.impl';
import { ProductMapper } from './infrastructure/persistence/mappers/product.mapper';
import { KafkaEventPublisher } from './infrastructure/messaging/kafka-event-publisher.impl';
import { KafkaEventListener } from './infrastructure/messaging/kafka-event-listener';
import { ProductEventConsumer } from './infrastructure/messaging/product-event.consumer';

import {
  CreateProductHandler,
  UpdateProductHandler,
  GetProductByIdHandler,
} from './application/handlers';
import { ProductGrpcController } from './presentation/grpc/product-grpc.controller';
import { IProductRepository, IDomainEventPublisher, IProductQuery } from './domain/ports';

const CommandHandlers = [
  CreateProductHandler,
  UpdateProductHandler,
];

const QueryHandlers = [GetProductByIdHandler];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      ProductEntity,
    ]),
    KafkaModule.forRoot(
      getKafkaConfig(SERVICE.PRODUCT, `${SERVICE.PRODUCT}-consumer`),
    ),
  ],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    { provide: IProductRepository, useClass: TypeOrmProductRepository },
    { provide: IProductQuery, useClass: TypeOrmProductRepository },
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
    TypeOrmProductRepository,
    TypeOrmOutboxRepository,
    TypeOrmProcessedEventsRepository,
    ProductMapper,
    KafkaEventPublisher,
    KafkaEventListener,
    ProductEventConsumer,
  ],
  controllers: [ProductRestController, ProductGrpcController],
  exports: [IProductRepository, IDomainEventPublisher, CqrsModule],
})
export class OrgProductModule {}
