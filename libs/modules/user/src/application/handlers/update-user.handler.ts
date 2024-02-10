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
export class UpdateUserCommandHandler implements ICommandHandler<UpdateUserCommand, UpdateUserResult> {
  constructor(
    @Inject(IUserRepository) private readonly userRepo: IUserRepository,
    @Inject(IEventPublisher) private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(command: UpdateUserCommand): Promise<UpdateUserResult> {
    const user = await this.userRepo.findById(command.userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.name = command.name;
    user.email = command.email;
    user.avatar = command.avatar ?? user.avatar;
    user.updatedAt = new Date();

    const saved = await this.userRepo.save(user);

    const event: UserUpdatedDomainEvent = {
      type: USER_EVENT_TYPES.USER_UPDATED,
      aggregateId: saved.id,
      userId: saved.id,
      changes: { name: saved.name, email: saved.email, avatar: saved.avatar },
      occurredAt: new Date().toISOString(),
    };
    await this.eventPublisher.publish(event);

    return {
      id: saved.id,
      email: saved.email,
      name: saved.name,
      avatar: saved.avatar,
      updatedAt: saved.updatedAt,
    };
  }
}
