import { Injectable } from '@nestjs/common';
import { Cart } from '../../../domain/aggregates/cart.aggregate';
import { CartEntity } from '../entities/cart.entity';

@Injectable()
export class CartMapper {
  toDomain(cartEntity: CartEntity): Cart {
    const cart = Cart.create(cartEntity.userId);
    return cart;
  }

  toEntity(domain: Cart): CartEntity {
    const entity = new CartEntity();
    entity.id = domain.getId();
    entity.userId = domain.getUserId();
    entity.totalItems = domain.getTotalItems();
    entity.totalPrice = domain.getTotalPrice();
    entity.createdAt = new Date(); // Cart doesn't expose createdAt publicly
    entity.updatedAt = domain.getUpdatedAt();
    return entity;
  }
}
