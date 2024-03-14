import { Injectable } from '@nestjs/common';
import { Order } from '../../../domain/aggregates/order.aggregate';
import { OrderItem } from '../../../domain/order-item';
import { OrderId } from '../../../domain/value-objects/order-id.vo';
import type { OrderEntity } from '../entities/order.entity';
import type { OrderItemEntity } from '../entities/order-item.entity';

@Injectable()
export class OrderMapper {
  toDomain(orderEntity: OrderEntity): Order {
    const order = new Order(
      new OrderId(orderEntity.id),
      orderEntity.userId,
      [], // items will be populated separately
      orderEntity.totalAmount,
      orderEntity.status,
      orderEntity.createdAt,
      orderEntity.updatedAt,
    );

    // Note: Items are typically loaded separately via repository methods
    // This is a simplified implementation
    return order;
  }

  toEntity(domain: Order): OrderEntity {
    const entity = new OrderEntity();
    entity.id = domain.getId();
    entity.userId = domain.getUserId();
    entity.totalAmount = domain.getTotalAmount();
    entity.status = domain.getStatus();
    entity.createdAt = domain.getCreatedAt();
    entity.updatedAt = domain.getUpdatedAt();
    // Note: items relationship is handled separately in repository
    return entity;
  }
}