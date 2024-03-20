import { Injectable } from '@nestjs/common';
import { Cart } from '../../../domain/aggregates/cart.aggregate';
import { CartItem } from '../../../domain/aggregates/cart-item';
import { CartId } from '../../../domain/value-objects/cart-id.vo';
import { CartItemId } from '../../../domain/value-objects/cart-item-id.vo';
import type { CartEntity } from '../entities/cart.entity';
import type { CartItemEntity } from '../entities/cart-item.entity';

@Injectable()
export class CartMapper {
  toDomain(cartEntity: CartEntity): Cart {
    const cart = new Cart(
      new CartId(cartEntity.id),
      cartEntity.userId,
      [],
      cartEntity.totalItems,
      cartEntity.totalPrice,
      cartEntity.createdAt,
      cartEntity.updatedAt
    );

    return cart;
  }

  toEntity(domain: Cart): CartEntity {
    const entity = new CartEntity();
    entity.id = domain.getId();
    entity.userId = domain.getUserId();
    entity.totalItems = domain.getTotalItems();
    entity.totalPrice = domain.getTotalPrice();
    entity.createdAt = domain.createdAt;
    entity.updatedAt = domain.updatedAt;
    return entity;
  }
}
