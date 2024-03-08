import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { RegisterCommand } from '../commands/register.command';
import { IUserAccountRepository } from '../../domain/ports/user-account-repository.port';
import { IDomainEventPublisher } from '../../domain/ports/event-publisher.port';
import { UserAccount } from '../../domain/aggregates/user-account.aggregate';
import { JwtService } from '@nestjs/jwt';
import { HashService } from '@org/core';

@CommandHandler(RegisterCommand)
export class RegisterHandler implements ICommandHandler<RegisterCommand> {
  constructor(
    @Inject(IUserAccountRepository)
    private readonly userAccountRepo: IUserAccountRepository,
    @Inject(IDomainEventPublisher)
    private readonly eventPublisher: IDomainEventPublisher,
    private readonly hashService: HashService,
    private readonly jwtService: JwtService,
  ) {}

  async execute({ email, password }: RegisterCommand) {
    const existing = await this.userAccountRepo.findByEmail(email);
    if (existing) {
      throw new Error('User already exists');
    }

    const passwordHash = await this.hashService.hash(password);
    const userAccount = UserAccount.register(email, passwordHash);
    await this.userAccountRepo.save(userAccount);

    const events = userAccount.getUncommittedEvents();
    await this.eventPublisher.publishMany(events as any);
    userAccount.uncommit();

    const accessToken = this.jwtService.signAccess({
      sub: userAccount.getId(),
      email: userAccount.getEmail(),
    });
    const refreshToken = this.jwtService.signRefresh({
      sub: userAccount.getId(),
      email: userAccount.getEmail(),
    });

    return {
      userId: userAccount.getId(),
      email: userAccount.getEmail(),
      accessToken,
      refreshToken,
    };
  }
}
