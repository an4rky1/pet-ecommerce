import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { DeactivateUserCommand } from '../commands/deactivate-user.command';
import { IUserRepository, IDomainEventPublisher } from '../../domain/ports';

@CommandHandler(DeactivateUserCommand)
export class DeactivateUserHandler implements ICommandHandler<DeactivateUserCommand> {
  constructor(
    @Inject(IUserRepository) private readonly userRepo: IUserRepository,
    @Inject(IDomainEventPublisher) private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ userId }: DeactivateUserCommand) {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.deactivate();
    await this.userRepo.save(user);

    const events = user.getUncommittedEvents();
    await this.eventPublisher.publishMany(events as any);
    user.uncommit();
  }
}
