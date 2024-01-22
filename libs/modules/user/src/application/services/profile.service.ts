import { Injectable } from '@nestjs/common';
import { Profile } from '../../domain/entities';
import { UpdateProfileDto } from '../dtos/user.dtos';

@Injectable()
export class ProfileService {
  async findByUserId(_userId: string): Promise<Profile | null> {
    return null;
  }

  async update(userId: string, dto: UpdateProfileDto): Promise<Profile> {
    return {
      id: '1',
      userId,
      bio: dto.bio ?? '',
      website: dto.website ?? '',
      location: dto.location ?? '',
      avatar: dto.avatar ?? null,
    };
  }
}
