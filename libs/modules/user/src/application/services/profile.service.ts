import { Injectable } from '@nestjs/common';
import { Profile } from '../../domain/entities';
import { UpdateProfileDto } from '../dtos/user.dtos';
import type { IProfileRepository } from '../../domain/ports';

@Injectable()
export class ProfileService {
  constructor(private readonly profileRepo: IProfileRepository) {}

  async findByUserId(userId: string): Promise<Profile | null> {
    return this.profileRepo.findByUserId(userId);
  }

  async update(userId: string, dto: UpdateProfileDto): Promise<Profile> {
    let profile = await this.profileRepo.findByUserId(userId);

    if (!profile) {
      profile = {
        id: crypto.randomUUID(),
        userId,
        bio: dto.bio ?? '',
        website: dto.website ?? '',
        location: dto.location ?? '',
        avatar: dto.avatar ?? null,
      };
    } else {
      profile.bio = dto.bio ?? profile.bio;
      profile.website = dto.website ?? profile.website;
      profile.location = dto.location ?? profile.location;
      profile.avatar = dto.avatar ?? profile.avatar;
    }

    return this.profileRepo.save(profile);
  }
}
