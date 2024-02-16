import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateUserCommand } from '../commands/create-user.command';
import { IUserRepository, IDomainEventPublisher } from '../../domain/ports';
import { User } from '../../domain/aggregates';

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ userId, email }: CreateUserCommand) {
    const existing = await this.userRepo.findById(userId);
    if (existing) {
      return { userId };
    }

    const user = User.create(userId, email);
    await this.userRepo.save(user);

    const events = user.uncommitAll();
    await this.eventPublisher.publishMany(events);

    return { userId: user.getId() };
  }
}
