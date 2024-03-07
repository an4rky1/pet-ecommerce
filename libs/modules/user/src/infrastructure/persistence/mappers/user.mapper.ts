import { Injectable } from '@nestjs/common';
import { User, Profile } from '../../../domain/aggregates/user.aggregate';
import { UserId } from '../../../domain/value-objects/user-id.vo';
import { Email } from '../../../domain/value-objects/email.vo';
import { Preferences } from '../../../domain/value-objects/user-settings.vo';
import type { UserEntity } from '../entities/user.entity';

@Injectable()
export class UserMapper {
  toDomain(userEntity: UserEntity): User {
    // Need to load profile and settings from their entities - for now using defaults
    const domainUser = new User(
      new UserId(userEntity.id),
      new Email(userEntity.email),
      Profile.create(''),
      Preferences.defaults(),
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
