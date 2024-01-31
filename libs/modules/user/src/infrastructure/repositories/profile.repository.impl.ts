import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProfileEntity } from '../entities';
import { Profile } from '../../domain/entities';
import { IProfileRepository } from '../../domain/ports';

@Injectable()
export class ProfileRepository implements IProfileRepository {
  constructor(
    @InjectRepository(ProfileEntity)
    private readonly profileEntityRepo: Repository<ProfileEntity>,
  ) {}

  async findByUserId(userId: string): Promise<Profile | null> {
    const entity = await this.profileEntityRepo.findOne({ where: { userId } });
    return entity ? this.toDomain(entity) : null;
  }

  async save(profile: Profile): Promise<Profile> {
    const entity = this.toEntity(profile);
    const saved = await this.profileEntityRepo.save(entity);
    return this.toDomain(saved);
  }

  private toEntity(domain: Profile): ProfileEntity {
    const entity = new ProfileEntity();
    entity.id = domain.id;
    entity.userId = domain.userId;
    entity.bio = domain.bio;
    entity.website = domain.website;
    entity.location = domain.location;
    entity.avatar = domain.avatar;
    return entity;
  }

  private toDomain(entity: ProfileEntity): Profile {
    return {
      id: entity.id,
      userId: entity.userId,
      bio: entity.bio,
      website: entity.website,
      location: entity.location,
      avatar: entity.avatar,
    };
  }
}
