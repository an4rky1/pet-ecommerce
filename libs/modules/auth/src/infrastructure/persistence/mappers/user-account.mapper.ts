import { Injectable } from '@nestjs/common';
import { UserAccount, Credentials, OAuthAccount } from '../../../domain/aggregates/user-account.aggregate';
import { Session } from '../../../domain/entities/session.entity';
import { UserId, Email, PasswordHash, UserStatus, SessionId, SessionToken, RefreshTokenHash, DeviceInfo, IpInfo } from '../../../domain/value-objects';
import { UserAccountEntity } from '../entities/user-account.entity';
import { SessionEntity } from '../entities/session.entity';
import { OAuthAccountEntity } from '../entities/oauth-account.entity';

@Injectable()
export class UserAccountMapper {
  toDomain(entity: UserAccountEntity, sessions: SessionEntity[] = [], oauthAccounts: OAuthAccountEntity[] = []): UserAccount {
    const credentials = entity.passwordHash
      ? new Credentials(
          new PasswordHash(entity.passwordHash),
          entity.createdAt,
          entity.createdAt,
        )
      : null;

    const domainSessions = sessions.map(s => this.sessionToDomain(s));
    const domainOAuth = oauthAccounts.map(oa => new OAuthAccount(oa.provider, oa.providerId, oa.email, oa.createdAt));

    return new UserAccount(
      new UserId(entity.id),
      new Email(entity.email),
      credentials,
      domainOAuth,
      domainSessions,
      new UserStatus(entity.status as any),
      entity.createdAt,
      entity.updatedAt,
    );
  }

  toEntity(domain: UserAccount): UserAccountEntity {
    const entity = new UserAccountEntity();
    entity.id = domain.getId();
    entity.email = domain.getEmail();
    entity.status = domain.getStatus();
    entity.createdAt = domain.createdAt;
    entity.updatedAt = domain.updatedAt;
    return entity;
  }

  private sessionToDomain(entity: SessionEntity): Session {
    const session = new Session(
      new SessionId(entity.id),
      new SessionToken('not_stored_in_db'),
      new RefreshTokenHash(entity.refreshTokenHash),
      DeviceInfo.create(entity.deviceInfo as any),
      IpInfo.create((entity.ipInfo || {}) as any),
      entity.createdAt,
      entity.expiresAt,
      entity.lastActivityAt ?? undefined,
    );

    if (entity.isRevoked) {
      session.revoke(entity.revokedReason || undefined);
    }

    return session;
  }
}
