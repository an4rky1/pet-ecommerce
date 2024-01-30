import { Injectable } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { DeleteUserCommand } from '../commands/delete-user.command';
import { IUserRepository } from '../../domain/ports';

@Injectable()
export class DeleteUserCommandHandler implements ICommandHandler<DeleteUserCommand, void> {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(command: DeleteUserCommand): Promise<void> {
    const user = await this.userRepo.findById(command.userId);
    if (!user) {
      throw new Error('User not found');
    }

    await this.userRepo.delete(command.userId);

    await this.eventPublisher.publish({
      type: 'user.deleted',
      userId: command.userId,
      timestamp: new Date(),
    });
  }
}
