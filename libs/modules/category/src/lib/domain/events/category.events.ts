import { IEvent } from '@nestjs/cqrs';

export abstract class DomainEvent implements IEvent {
  abstract readonly type: string;
  readonly occurredAt: Date = new Date();
}

export class CategoryCreatedEvent extends DomainEvent {
  readonly type = 'category.created';

  constructor(
    readonly categoryId: string,
    readonly name: string,
  ) {
    super();
  }
}

export class CategoryUpdatedEvent extends DomainEvent {
  readonly type = 'category.updated';

  constructor(
    readonly categoryId: string,
    readonly name: string,
  ) {
    super();
  }
}

export class CategoryDeactivatedEvent extends DomainEvent {
  readonly type = 'category.deactivated';

  constructor(
    readonly categoryId: string,
  ) {
    super();
  }
}