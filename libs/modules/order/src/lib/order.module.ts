import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from '@org/core';
import { OrderEntity } from './infrastructure/persistence/entities/order.entity';
import { OrderItemEntity } from './infrastructure/persistence/entities/order-item.entity';
import { TypeOrmOrderRepository } from './infrastructure/persistence/repositories/order.repository.impl';
import { OrderMapper } from './infrastructure/persistence/mappers/order.mapper';
import { ICartRepository } from '@org/cart';
import { IUserRepository } from '@org/user';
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
  ],
  providers: [
    ...CommandHandlers,
    { provide: IOrderRepository, useClass: TypeOrmOrderRepository },
    { provide: ICartRepository, useClass: require('@org/cart').ICartRepository }, // This is a placeholder; we'll adjust based on how we import
    { provide: IUserRepository, useClass: require('@org/user').IUserRepository },
    OrderMapper,
  ],
  exports: [IOrderRepository, CqrsModule],
})
export class OrgOrderModule {}