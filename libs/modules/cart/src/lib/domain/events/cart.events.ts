import { IEvent } from '@nestjs/cqrs';

export abstract class DomainEvent implements IEvent {
  abstract readonly type: string;
  readonly occurredAt: Date = new Date();
}

export class CartItemAddedEvent extends DomainEvent {
  readonly type = 'cart.item_added';

  constructor(
    readonly cartId: string,
    readonly productId: string,
    readonly quantity: number,
  ) {
    super();
  }
}

export class CartItemRemovedEvent extends DomainEvent {
  readonly type = 'cart.item_removed';

  constructor(
    readonly cartId: string,
    readonly productId: string,
    readonly quantity: number,
  ) {
    super();
  }
}

export class CartItemUpdatedEvent extends DomainEvent {
  readonly type = 'cart.item_updated';

  constructor(
    readonly cartId: string,
    readonly productId: string,
    readonly quantity: number,
  ) {
    super();
  }
}

export class CartClearedEvent extends DomainEvent {
  readonly type = 'cart.cleared';

  constructor(
    readonly cartId: string,
  ) {
    super();
  }
}