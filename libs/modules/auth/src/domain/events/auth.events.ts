import { IEvent } from '@nestjs/cqrs';

export abstract class DomainEvent implements IEvent {
  abstract readonly type: string;
  readonly occurredAt: Date = new Date();
}

export class UserRegisteredEvent extends DomainEvent {
  readonly type = 'user.registered';

  constructor(
    readonly userId: string,
    readonly email: string,
  ) {
    super();
  }
}

export class UserLoggedInEvent extends DomainEvent {
  readonly type = 'user.logged_in';

  constructor(
    readonly userId: string,
    readonly email: string,
    readonly sessionId: string,
    readonly deviceName: string,
  ) {
    super();
  }
}

export class UserLoggedOutEvent extends DomainEvent {
  readonly type = 'user.logged_out';

  constructor(
    readonly userId: string,
    readonly sessionId: string,
  ) {
    super();
  }
}

export class PasswordChangedEvent extends DomainEvent {
  readonly type = 'user.password_changed';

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

export class SessionRevokedEvent extends DomainEvent {
  readonly type = 'session.revoked';

  constructor(
    readonly userId: string,
    readonly sessionId: string,
    readonly reason?: string,
  ) {
    super();
  }
}
