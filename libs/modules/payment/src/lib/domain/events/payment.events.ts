import { IEvent } from '@nestjs/cqrs';

export abstract class DomainEvent implements IEvent {
  abstract readonly type: string;
  readonly occurredAt: Date = new Date();
}

export class PaymentSucceededEvent extends DomainEvent {
  readonly type = 'payment.succeeded';

  constructor(
    readonly paymentId: string,
    readonly orderId: string,
    readonly amount: number,
  ) {
    super();
  }
}

export class PaymentFailedEvent extends DomainEvent {
  readonly type = 'payment.failed';

  constructor(
    readonly paymentId: string,
    readonly orderId: string,
    readonly amount: number,
  ) {
    super();
  }
}