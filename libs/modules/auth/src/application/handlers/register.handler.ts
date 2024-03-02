import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { RegisterCommand } from '../commands/register.command';
import { IUserAccountRepository } from '../../domain/ports/user-account-repository.port';
import { IDomainEventPublisher } from '../../domain/ports/event-publisher.port';
import { UserAccount } from '../../domain/aggregates/user-account.aggregate';

@CommandHandler(RegisterCommand)
export class RegisterHandler implements ICommandHandler<RegisterCommand> {
  constructor(
    @Inject(IUserAccountRepository)
    private readonly userAccountRepo: IUserAccountRepository,
    @Inject(IDomainEventPublisher)
    private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ email, password }: RegisterCommand) {
    const existing = await this.userAccountRepo.findByEmail(email);
    if (existing) {
      throw new Error('User already exists');
    }

    const userAccount = UserAccount.register(email, password);
    await this.userAccountRepo.save(userAccount);

    const events = userAccount.getUncommittedEvents();
    await this.eventPublisher.publishMany(events as any);
    userAccount.uncommit();

    return {
      userId: userAccount.getId(),
      email: userAccount.getEmail(),
      accessToken: `mock_access_token_${userAccount.getId()}`,
      refreshToken: `mock_refresh_token_${userAccount.getId()}`,
    };
  }
}
