import { Injectable } from '@nestjs/common';
import { Cart } from '../../../domain/cart.aggregate';
import { CartItem } from '../../../domain/cart-item';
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
      [], // items will be populated separately
      cartEntity.totalItems,
      cartEntity.totalPrice,
      cartEntity.createdAt,
      cartEntity.updatedAt,
    );

    // Note: Items are typically loaded separately via repository methods
    // This is a simplified implementation
    return cart;
  }

  toEntity(domain: Cart): CartEntity {
    const entity = new CartEntity();
    entity.id = domain.getId();
    entity.userId = domain.getUserId();
    entity.totalItems = domain.getTotalItems();
    entity.totalPrice = domain.getTotalPrice();
    // Note: items relationship is handled separately in repository
    entity.createdAt = domain.createdAt;
    entity.updatedAt = domain.updatedAt;
    return entity;
  }
}