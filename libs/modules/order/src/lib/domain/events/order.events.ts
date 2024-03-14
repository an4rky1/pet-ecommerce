import { IEvent } from '@nestjs/cqrs';

export abstract class DomainEvent implements IEvent {
  abstract readonly type: string;
  readonly occurredAt: Date = new Date();
}

export class OrderCreatedEvent extends DomainEvent {
  readonly type = 'order.created';

  constructor(
    readonly orderId: string,
    readonly userId: string,
    readonly totalAmount: number,
  ) {
    super();
  }
}

export class OrderStatusChangedEvent extends DomainEvent {
  readonly type = 'order.status_changed';

  constructor(
    readonly orderId: string,
    readonly status: string,
  ) {
    super();
  }
}