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

import { CategoryEntity } from './infrastructure/persistence/entities/category.entity';
import { TypeOrmCategoryRepository } from './infrastructure/persistence/repositories/category.repository.impl';
import { CategoryMapper } from './infrastructure/persistence/mappers/category.mapper';

import {
  CreateCategoryHandler,
  UpdateCategoryHandler,
  GetCategoryByIdHandler,
} from './application/handlers';
import { CategoryGrpcController } from './presentation/grpc/category-grpc.controller';
import { ICategoryRepository } from './domain/ports/category-repository.port';

const CommandHandlers = [CreateCategoryHandler, UpdateCategoryHandler];

const QueryHandlers = [GetCategoryByIdHandler];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([CategoryEntity]),
    KafkaModule.forRoot(
      getKafkaConfig(SERVICE.CATEGORY, `${SERVICE.CATEGORY}-consumer`),
    ),
  ],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    { provide: ICategoryRepository, useClass: TypeOrmCategoryRepository },
    { provide: IOutboxRepository, useClass: TypeOrmCategoryRepository },
    {
      provide: IProcessedEventsRepository,
      useClass: TypeOrmCategoryRepository,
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
    CategoryMapper,
  ],
  controllers: [CategoryGrpcController],
  exports: [ICategoryRepository, CqrsModule],
})
export class OrgCategoryModule {}
