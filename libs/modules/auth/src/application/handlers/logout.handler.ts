import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { LogoutCommand } from '../commands/logout.command';
import { IUserAccountRepository } from '../../domain/ports/user-account-repository.port';
import { IDomainEventPublisher } from '../../domain/ports/event-publisher.port';

@CommandHandler(LogoutCommand)
export class LogoutHandler implements ICommandHandler<LogoutCommand> {
  constructor(
    @Inject(IUserAccountRepository) private readonly userAccountRepo: IUserAccountRepository,
    @Inject(IDomainEventPublisher) private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ userId, sessionId }: LogoutCommand) {
    const userAccount = await this.userAccountRepo.findById(userId);
    if (!userAccount) {
      throw new Error('User not found');
    }

    userAccount.revokeSession(sessionId);

    await this.userAccountRepo.save(userAccount);

    const events = userAccount.uncommitAll();
    await this.eventPublisher.publishMany(events);
  }
}
