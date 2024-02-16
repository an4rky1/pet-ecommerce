import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DeactivateUserCommand } from '../commands/deactivate-user.command';
import { IUserRepository, IDomainEventPublisher } from '../../domain/ports';

@CommandHandler(DeactivateUserCommand)
export class DeactivateUserHandler implements ICommandHandler<DeactivateUserCommand> {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ userId }: DeactivateUserCommand) {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.deactivate();
    await this.userRepo.save(user);

    const events = user.uncommitAll();
    await this.eventPublisher.publishMany(events);
  }
}
