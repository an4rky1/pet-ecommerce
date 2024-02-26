import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateUserCommand } from '../commands/create-user.command';
import { IUserRepository, IDomainEventPublisher } from '../../domain/ports';
import { User } from '../../domain/aggregates';

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(
    @Inject(IUserRepository) private readonly userRepo: IUserRepository,
    @Inject(IDomainEventPublisher) private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ userId, email }: CreateUserCommand) {
    const existing = await this.userRepo.findById(userId);
    if (existing) {
      return { userId };
    }

    const user = User.create(userId, email);
    await this.userRepo.save(user);

    const events = user.getUncommittedEvents();
    await this.eventPublisher.publishMany(events as any);
    user.uncommit();

    return { userId: user.getId() };
  }
}
