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
import { SERVICE, getKafkaConfig } from '@org/shared';

import { ProductEntity } from './infrastructure/persistence/entities/product.entity';
import { TypeOrmProductRepository } from './infrastructure/persistence/repositories/product.repository.impl';
import { ProductMapper } from './infrastructure/persistence/mappers/product.mapper';
import { CategoryGrpcClient } from './infrastructure/clients/category-grpc.client';

import {
  CreateProductHandler,
  UpdateProductHandler,
  GetProductByIdHandler,
} from './application/handlers';
import { ProductGrpcController } from './presentation/grpc/product-grpc.controller';
import { IProductRepository } from './domain/ports/product-repository.port';

const CommandHandlers = [CreateProductHandler, UpdateProductHandler];

const QueryHandlers = [GetProductByIdHandler];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([ProductEntity]),
    KafkaModule.forRoot(
      getKafkaConfig(SERVICE.PRODUCT, `${SERVICE.PRODUCT}-consumer`),
    ),
  ],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    { provide: IProductRepository, useClass: TypeOrmProductRepository },
    { provide: IOutboxRepository, useClass: TypeOrmProductRepository },
    {
      provide: IProcessedEventsRepository,
      useClass: TypeOrmProductRepository,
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
    ProductMapper,
    CategoryGrpcClient,
  ],
  controllers: [ProductGrpcController],
  exports: [IProductRepository, CqrsModule],
})
export class OrgProductModule {}
