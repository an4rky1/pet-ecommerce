import { AggregateRoot } from '@nestjs/cqrs';
import { UserId, Email, PasswordHash, UserStatus } from '../value-objects';
import {
  Session,
  SessionToken,
  RefreshTokenHash,
  DeviceInfo,
  IpInfo,
} from '../value-objects';
import {
  UserRegisteredEvent,
  UserLoggedInEvent,
  UserDeactivatedEvent,
  PasswordChangedEvent,
} from '../events';

export class Credentials {
  constructor(
    readonly passwordHash: PasswordHash,
    readonly createdAt: Date,
    readonly lastChangedAt: Date,
  ) {}

  static create(passwordHash: string): Credentials {
    const now = new Date();
    return new Credentials(new PasswordHash(passwordHash), now, now);
  }
}

export class OAuthAccount {
  constructor(
    readonly provider: string,
    readonly providerId: string,
    readonly email?: string,
    readonly linkedAt: Date = new Date(),
  ) {}
}

export class UserAccount extends AggregateRoot {
  private constructor(
    readonly id: UserId,
    private email: Email,
    private credentials: Credentials | null,
    private oauthAccounts: OAuthAccount[],
    private sessions: Session[],
    private status: UserStatus,
    readonly createdAt: Date,
    private updatedAt: Date,
  ) {
    super();
  }

  static register(email: string, passwordHash: string): UserAccount {
    const now = new Date();
    const user = new UserAccount(
      new UserId(),
      new Email(email),
      Credentials.create(passwordHash),
      [],
      [],
      UserStatus.active(),
      now,
      now,
    );

    user.apply(new UserRegisteredEvent(user.id.toString(), user.email.value));
    return user;
  }

  static registerViaOAuth(
    provider: string,
    providerId: string,
    email: string,
  ): UserAccount {
    const now = new Date();
    const user = new UserAccount(
      new UserId(),
      new Email(email),
      null,
      [new OAuthAccount(provider, providerId, email)],
      [],
      UserStatus.active(),
      now,
      now,
    );

    user.apply(new UserRegisteredEvent(user.id.toString(), user.email.value));
    return user;
  }

  login(
    password: string,
    sessionToken: SessionToken,
    refreshTokenHash: string,
    deviceInfo: DeviceInfo,
    ipInfo: IpInfo,
    sessionTtlMs: number,
  ): void {
    if (!this.credentials) {
      throw new Error('No credentials set');
    }

    if (!this.status.isActive()) {
      throw new Error(`User account is ${this.status.value}`);
    }

    const session = Session.create(
      sessionToken,
      new RefreshTokenHash(refreshTokenHash),
      deviceInfo,
      ipInfo,
      sessionTtlMs,
    );
    this.sessions.push(session);

    this.apply(
      new UserLoggedInEvent(
        this.id.toString(),
        this.email.value,
        session.id.toString(),
        deviceInfo.deviceName,
      ),
    );
  }

  revokeSession(sessionId: string, reason?: string): void {
    const session = this.sessions.find((s) => s.id.toString() === sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    const event = session.revoke(reason);
    this.apply(event);
  }

  revokeAllSessions(reason?: string): void {
    for (const session of this.sessions) {
      if (session.isValid()) {
        const event = session.revoke(reason);
        this.apply(event);
      }
    }
  }

  deactivate(): void {
    this.status = UserStatus.deactivated();
    this.updatedAt = new Date();
    this.revokeAllSessions('user_deactivated');
    this.apply(new UserDeactivatedEvent(this.id.toString()));
  }

  changePassword(newPasswordHash: string): void {
    if (!this.credentials) {
      throw new Error('No credentials set');
    }

    this.updatedAt = new Date();
    this.apply(new PasswordChangedEvent(this.id.toString()));
  }

  getId(): string {
    return this.id.toString();
  }

  getEmail(): string {
    return this.email.value;
  }

  getCredentials(): Credentials | null {
    return this.credentials;
  }

  getStatus(): string {
    return this.status.value;
  }

  getActiveSessions(): Session[] {
    return this.sessions.filter((s) => s.isValid());
  }
}
