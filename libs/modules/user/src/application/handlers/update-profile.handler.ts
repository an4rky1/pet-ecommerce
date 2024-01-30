import { Injectable } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { UpdateProfileCommand } from '../commands/update-profile.command';
import { IProfileRepository } from '../../domain/ports';
import { Profile } from '../../domain/entities';

export interface UpdateProfileResult {
  id: string;
  userId: string;
  bio: string;
  website: string;
  location: string;
  avatar: string | null;
}

@Injectable()
export class UpdateProfileCommandHandler implements ICommandHandler<UpdateProfileCommand, UpdateProfileResult> {
  constructor(
    private readonly profileRepo: IProfileRepository,
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(command: UpdateProfileCommand): Promise<UpdateProfileResult> {
    let profile = await this.profileRepo.findByUserId(command.userId);

    if (!profile) {
      profile = {
        id: crypto.randomUUID(),
        userId: command.userId,
        bio: command.bio ?? '',
        website: command.website ?? '',
        location: command.location ?? '',
        avatar: command.avatar ?? null,
      } as Profile;
    } else {
      profile.bio = command.bio ?? profile.bio;
      profile.website = command.website ?? profile.website;
      profile.location = command.location ?? profile.location;
      profile.avatar = command.avatar ?? profile.avatar;
    }

    const saved = await this.profileRepo.save(profile);

    await this.eventPublisher.publish({
      type: 'profile.updated',
      userId: command.userId,
      timestamp: new Date(),
    });

    return {
      id: saved.id,
      userId: saved.userId,
      bio: saved.bio,
      website: saved.website,
      location: saved.location,
      avatar: saved.avatar,
    };
  }
}
