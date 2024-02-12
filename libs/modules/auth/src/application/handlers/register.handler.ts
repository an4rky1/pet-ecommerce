import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RegisterCommand } from '../commands/register.command';
import { IUserAccountRepository } from '../../domain/ports/user-account-repository.port';
import { IDomainEventPublisher } from '../../domain/ports/event-publisher.port';
import { UserAccount } from '../../domain/aggregates/user-account.aggregate';

@CommandHandler(RegisterCommand)
export class RegisterHandler implements ICommandHandler<RegisterCommand> {
  constructor(
    private readonly userAccountRepo: IUserAccountRepository,
    private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ email, password }: RegisterCommand) {
    const existing = await this.userAccountRepo.findByEmail(email);
    if (existing) {
      throw new Error('User already exists');
    }

    const userAccount = UserAccount.register(email, password);
    await this.userAccountRepo.save(userAccount);

    const events = userAccount.uncommitAll();
    await this.eventPublisher.publishMany(events);

    return { userId: userAccount.getId() };
  }
}
