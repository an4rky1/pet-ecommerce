import { Injectable } from '@nestjs/common';
import { User, Profile } from '../../domain/aggregates';
import { UserId, Email, Preferences } from '../../domain/value-objects';
import { UserEntity } from '../entities/user.entity';
import { ProfileEntity } from '../entities/profile.entity';
import { UserSettingsEntity } from '../entities/settings.entity';

@Injectable()
export class UserMapper {
  toDomain(userEntity: UserEntity, profileEntity: ProfileEntity, settingsEntity: UserSettingsEntity): User {
    const domainUser = new User(
      new UserId(userEntity.id),
      new Email(userEntity.email),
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
