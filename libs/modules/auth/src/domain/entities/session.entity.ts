import {
  SessionId,
  SessionToken,
  RefreshTokenHash,
  DeviceInfo,
  IpInfo,
} from '../value-objects';
import { SessionRevokedEvent } from '../events';

export class Session {
  private _lastActivityAt: Date;

  constructor(
    readonly id: SessionId,
    readonly token: SessionToken,
    readonly refreshTokenHash: RefreshTokenHash,
    readonly deviceInfo: DeviceInfo,
    readonly ipInfo: IpInfo,
    readonly createdAt: Date,
    readonly expiresAt: Date,
    readonly revokedAt?: Date,
    readonly revokedReason?: string,
    lastActivityAt?: Date,
  ) {
    this._lastActivityAt = lastActivityAt ?? createdAt;
  }

  get lastActivityAt(): Date {
    return this._lastActivityAt;
  }

  get isRevoked(): boolean {
    return this.revokedAt !== undefined;
  }

  static create(
    token: SessionToken,
    refreshTokenHash: RefreshTokenHash,
    deviceInfo: DeviceInfo,
    ipInfo: IpInfo,
    ttlMs: number,
  ): Session {
    const now = new Date();
    return new Session(
      new SessionId(),
      token,
      refreshTokenHash,
      deviceInfo,
      ipInfo,
      now,
      new Date(now.getTime() + ttlMs),
    );
  }

  recordActivity(): void {
    this._lastActivityAt = new Date();
  }

  revoke(reason?: string): SessionRevokedEvent {
    this.revokedAt = new Date();
    this.revokedReason = reason;
    return new SessionRevokedEvent('unknown', this.id.toString(), reason);
  }

  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  isValid(): boolean {
    return this.revokedAt === undefined && !this.isExpired();
  }
}
