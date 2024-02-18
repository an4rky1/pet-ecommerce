import { Injectable } from '@nestjs/common';
import { User, Profile } from '../../../domain/aggregates/user.aggregate';
import { UserId, Email, Preferences } from '../../../domain/value-objects/user-settings.vo';
import { UserId as UserIdVO } from '../../../domain/value-objects/user-id.vo';
import { Email as EmailVO } from '../../../domain/value-objects/email.vo';
import { UserEntity } from '../entities/user.entity';
import { ProfileEntity } from '../entities/profile.entity';
import { UserSettingsEntity } from '../entities/settings.entity';

@Injectable()
export class UserMapper {
  toDomain(userEntity: UserEntity, profileEntity: ProfileEntity, settingsEntity: UserSettingsEntity): User {
    const domainUser = new User(
      new UserIdVO(userEntity.id),
      new EmailVO(userEntity.email),
      new Profile(profileEntity.displayName, profileEntity.avatarUrl, profileEntity.bio),
      new Preferences(settingsEntity.theme, settingsEntity.language, settingsEntity.notificationsEnabled),
      userEntity.isActive,
      userEntity.createdAt,
      userEntity.updatedAt,
    );

    return domainUser;
  }

  toEntity(domain: User): UserEntity {
    const entity = new UserEntity();
    entity.id = domain.getId();
    entity.email = domain.getEmail();
    entity.isActive = domain.getIsActive();
    return entity;
  }
}
