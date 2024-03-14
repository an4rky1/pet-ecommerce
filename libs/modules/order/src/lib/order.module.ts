import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from '@org/core';
import { OrderEntity } from './infrastructure/persistence/entities/order.entity';
import { OrderItemEntity } from './infrastructure/persistence/entities/order-item.entity';
import { TypeOrmOrderRepository } from './infrastructure/persistence/repositories/order.repository.impl';
import { OrderMapper } from './infrastructure/persistence/mappers/order.mapper';
import { OrgCartModule } from '@org/cart';
import { UserModule } from '@org/user';
import { IOrderRepository } from './domain/ports/order-repository.port';
import { CreateOrderHandler } from './application/handlers/create-order.handler';

const CommandHandlers = [
  CreateOrderHandler,
];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      OrderEntity,
      OrderItemEntity,
    ]),
    RedisModule,
    OrgCartModule,
    UserModule,
  ],
  providers: [
    ...CommandHandlers,
    { provide: IOrderRepository, useClass: TypeOrmOrderRepository },
    OrderMapper,
  ],
  exports: [IOrderRepository, CqrsModule],
})
export class OrgOrderModule {}