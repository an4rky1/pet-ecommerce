import { AggregateRoot } from '@nestjs/cqrs';
import { OrderId } from './value-objects/order-id.vo';
import { OrderItem } from './order-item';
import { OrderStatus } from './order-status.enum';
import { OrderCreatedEvent, OrderStatusChangedEvent } from './events';

export class Order extends AggregateRoot {
  private constructor(
    readonly id: OrderId,
    private userId: string,
    private items: OrderItem[],
    private totalAmount: number,
    private status: OrderStatus,
    readonly createdAt: Date,
    private updatedAt: Date,
  ) {
    super();
  }

  static create(userId: string, items: OrderItem[]): Order {
    const now = new Date();
    const totalAmount = items.reduce((sum, item) => sum + item.getTotalPrice(), 0);
    const order = new Order(
      new OrderId(),
      userId,
      items,
      totalAmount,
      OrderStatus.PENDING,
      now,
      now,
    );

    order.apply(new OrderCreatedEvent(order.id.toString(), order.userId, order.totalAmount));
    return order;
  }

  updateStatus(status: OrderStatus): void {
    this.status = status;
    this.updatedAt = new Date();
    this.apply(new OrderStatusChangedEvent(this.id.toString(), this.status));
  }

  getId(): string {
    return this.id.toString();
  }

  getUserId(): string {
    return this.userId;
  }

  getItems(): OrderItem[] {
    return [...this.items];
  }

  getTotalAmount(): number {
    return this.totalAmount;
  }

  getStatus(): OrderStatus {
    return this.status;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }

  getUpdatedAt(): Date {
    return this.updatedAt;
  }
}