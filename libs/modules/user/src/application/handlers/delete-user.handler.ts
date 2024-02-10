import { Injectable, Inject } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { DeleteUserCommand } from '../commands/delete-user.command';
import { IUserRepository } from '../../domain/ports';
import { USER_EVENT_TYPES, UserDeletedDomainEvent } from '@org/contracts';

@Injectable()
export class DeleteUserCommandHandler
  implements ICommandHandler<DeleteUserCommand, void>
{
  constructor(
    @Inject(IUserRepository) private readonly userRepo: IUserRepository,
    @Inject(IEventPublisher) private readonly eventPublisher: IEventPublisher
  ) {}

  async execute(command: DeleteUserCommand): Promise<void> {
    const user = await this.userRepo.findById(command.userId);
    if (!user) {
      throw new Error('User not found');
    }

    await this.userRepo.delete(command.userId);

    const event: UserDeletedDomainEvent = {
      type: USER_EVENT_TYPES.USER_DELETED,
      aggregateId: command.userId,
      userId: command.userId,
      occurredAt: new Date().toISOString(),
    };
    await this.eventPublisher.publish(event);
  }
}
