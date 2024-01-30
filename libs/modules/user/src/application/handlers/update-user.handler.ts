import { Injectable } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { UpdateUserCommand } from '../commands/update-user.command';
import { IUserRepository } from '../../domain/ports';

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
    private readonly userRepo: IUserRepository,
    private readonly eventPublisher: IEventPublisher,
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

    await this.eventPublisher.publish({
      type: 'user.updated',
      userId: saved.id,
      changes: { name: saved.name, email: saved.email, avatar: saved.avatar },
      timestamp: new Date(),
    });

    return {
      id: saved.id,
      email: saved.email,
      name: saved.name,
      avatar: saved.avatar,
      updatedAt: saved.updatedAt,
    };
  }
}
