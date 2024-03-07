import { Injectable, Inject } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { UpdateUserCommand } from '../commands/update-user.command';
import { IUserRepository } from '../../domain/ports';
import { USER_EVENT_TYPES, UserUpdatedDomainEvent } from '@org/contracts';

export interface UpdateUserResult {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  updatedAt: Date;
}

@Injectable()
export class UpdateUserCommandHandler implements ICommandHandler<
  UpdateUserCommand,
  UpdateUserResult
> {
  constructor(
    @Inject(IUserRepository) private readonly userRepo: IUserRepository,
    @Inject(IEventPublisher) private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(command: UpdateUserCommand): Promise<UpdateUserResult> {
    const user = await this.userRepo.findById(command.userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Use aggregate methods for updates
    const profile = user.getProfile();
    profile.withDisplayName(command.name);
    profile.withAvatarUrl(command.avatar ?? null);

    user.updateProfile(command.name, command.avatar ?? null, profile.bio);

    const saved = await this.userRepo.save(user);

    const event: UserUpdatedDomainEvent = {
      type: USER_EVENT_TYPES.USER_UPDATED,
      aggregateId: saved.getId(),
      userId: saved.getId(),
      changes: {
        name: command.name,
        email: command.email,
        avatar: command.avatar,
      },
      occurredAt: new Date().toISOString(),
    };
    await this.eventPublisher.publish(event);

    return {
      id: saved.getId(),
      email: saved.getEmail(),
      name: profile.displayName,
      avatar: profile.avatarUrl,
      updatedAt: new Date(),
    };
  }
}
