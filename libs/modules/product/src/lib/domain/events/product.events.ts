import { IEvent } from '@nestjs/cqrs';

export abstract class DomainEvent implements IEvent {
  abstract readonly type: string;
  readonly occurredAt: Date = new Date();
}

export class ProductCreatedEvent extends DomainEvent {
  readonly type = 'product.created';

  constructor(
    readonly productId: string,
    readonly name: string,
    readonly sku: string,
  ) {
    super();
  }
}

export class ProductUpdatedEvent extends DomainEvent {
  readonly type = 'product.updated';

  constructor(
    readonly productId: string,
    readonly name: string,
    readonly sku: string,
  ) {
    super();
  }
}

export class ProductDeactivatedEvent extends DomainEvent {
  readonly type = 'product.deactivated';

  constructor(
    readonly productId: string,
  ) {
    super();
  }
}

export class ProductStockUpdatedEvent extends DomainEvent {
  readonly type = 'product.stock_updated';

  constructor(
    readonly productId: string,
    readonly stock: number,
  ) {
    super();
  }
}