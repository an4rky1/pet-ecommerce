import { IEvent } from '@nestjs/cqrs';

export abstract class DomainEvent implements IEvent {
  abstract readonly type: string;
  readonly occurredAt: Date = new Date();
}

export class UserCreatedEvent extends DomainEvent {
  readonly type = 'user.created';

  constructor(
    readonly userId: string,
    readonly email: string,
  ) {
    super();
  }
}

export class ProfileUpdatedEvent extends DomainEvent {
  readonly type = 'user.profile_updated';

  constructor(
    readonly userId: string,
    readonly displayName: string,
  ) {
    super();
  }
}

export class SettingsUpdatedEvent extends DomainEvent {
  readonly type = 'user.settings_updated';

  constructor(
    readonly userId: string,
  ) {
    super();
  }
}

export class UserDeactivatedEvent extends DomainEvent {
  readonly type = 'user.deactivated';

  constructor(
    readonly userId: string,
  ) {
    super();
  }
}
