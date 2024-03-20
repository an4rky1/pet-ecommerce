import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from '@org/core';
import { CartEntity } from './infrastructure/persistence/entities/cart.entity';
import { CartItemEntity } from './infrastructure/persistence/entities/cart-item.entity';
import { TypeOrmCartRepository } from './infrastructure/persistence/repositories/cart.repository.impl';
import { CartRedisRepository } from './infrastructure/persistence/cart-redis.repository.impl';
import { CartMapper } from './infrastructure/persistence/mappers/cart.mapper';
import { ICartRepository } from './domain/ports/cart-repository.port';
import { ProductGrpcClient } from './infrastructure/clients/product-grpc.client';
import { GetCartByUserIdHandler } from './application/handlers/get-cart-by-user-id.handler';
import { AddItemToCartHandler } from './application/handlers/add-item-to-cart.handler';
import { RemoveItemFromCartHandler } from './application/handlers/remove-item-from-cart.handler';
import { UpdateItemQuantityHandler } from './application/handlers/update-item-quantity.handler';
import { ClearCartHandler } from './application/handlers/clear-cart.handler';

const CommandHandlers = [
  AddItemToCartHandler,
  RemoveItemFromCartHandler,
  UpdateItemQuantityHandler,
  ClearCartHandler,
];

const QueryHandlers = [GetCartByUserIdHandler];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([CartEntity, CartItemEntity]),
    RedisModule,
  ],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    { provide: ICartRepository, useClass: CartRedisRepository },
    CartRedisRepository,
    TypeOrmCartRepository,
    CartMapper,
    ProductGrpcClient,
  ],
  exports: [ICartRepository, CqrsModule, ProductGrpcClient],
})
export class OrgCartModule {}
