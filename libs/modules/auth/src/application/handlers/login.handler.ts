import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { LoginCommand } from '../commands/login.command';
import { IUserAccountRepository } from '../../domain/ports/user-account-repository.port';
import { IDomainEventPublisher } from '../../domain/ports/event-publisher.port';
import { UserAccount } from '../../domain/aggregates/user-account.aggregate';
import { SessionToken, DeviceInfo, IpInfo } from '../../domain/value-objects';
import { SessionRepository } from '../../infrastructure/persistence/repositories/session.repository.impl';

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<LoginCommand> {
  constructor(
    @Inject(IUserAccountRepository)
    private readonly userAccountRepo: IUserAccountRepository,
    @Inject(IDomainEventPublisher)
    private readonly eventPublisher: IDomainEventPublisher,
    private readonly sessionRepo: SessionRepository,
  ) {}

  async execute(command: LoginCommand) {
    const userAccount = await this.userAccountRepo.findByEmail(command.email);
    if (!userAccount) {
      throw new Error('User not found');
    }

    const sessionToken = new SessionToken(command.token);
    const deviceInfo = DeviceInfo.create(command.deviceInfo);
    const ipInfo = IpInfo.create(command.ipInfo);

    userAccount.login(
      command.password,
      sessionToken,
      command.refreshTokenHash,
      deviceInfo,
      ipInfo,
      command.sessionTtlMs,
    );

    await this.userAccountRepo.save(userAccount);

    const newSession = userAccount.getActiveSessions().pop();
    if (newSession) {
      const expiresAt = new Date(Date.now() + command.sessionTtlMs);
      await this.sessionRepo.saveForUser(
        userAccount.getId(),
        command.refreshTokenHash,
        deviceInfo.toJSON(),
        ipInfo.toJSON(),
        expiresAt,
      );
    }

    const events = userAccount.getUncommittedEvents();
    await this.eventPublisher.publishMany(events as any);
    userAccount.uncommit();

    return {
      userId: userAccount.getId(),
      email: userAccount.getEmail(),
      accessToken: `mock_access_token_${userAccount.getId()}`,
      refreshToken: command.refreshTokenHash,
      sessionId: userAccount.getActiveSessions().pop()?.id.toString(),
    };
  }
}
