import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { LoginCommand } from '../commands/login.command';
import { IUserAccountRepository } from '../../domain/ports/user-account-repository.port';
import { IDomainEventPublisher } from '../../domain/ports/event-publisher.port';
import { UserAccount } from '../../domain/aggregates/user-account.aggregate';
import {
  SessionToken,
  DeviceInfo,
  IpInfo,
  RefreshTokenHash,
} from '../../domain/value-objects';
import { SessionRepository } from '../../infrastructure/persistence/repositories/session.repository.impl';
import { JwtService } from '@nestjs/jwt';
import { HashService } from '@org/core';

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<LoginCommand> {
  constructor(
    @Inject(IUserAccountRepository)
    private readonly userAccountRepo: IUserAccountRepository,
    @Inject(IDomainEventPublisher)
    private readonly eventPublisher: IDomainEventPublisher,
    private readonly hashService: HashService,
    private readonly jwtService: JwtService,
    private readonly sessionRepo: SessionRepository,
  ) {}

  async execute(command: LoginCommand) {
    const userAccount = await this.userAccountRepo.findByEmail(command.email);
    if (!userAccount) {
      throw new Error('User not found');
    }

    const credentials = userAccount.getCredentials();
    if (
      !credentials ||
      !(await this.hashService.verify(
        command.password,
        credentials.passwordHash.value,
      ))
    ) {
      throw new Error('Invalid password');
    }

    const accessToken = this.jwtService.signAccess({
      sub: userAccount.getId(),
      email: userAccount.getEmail(),
    });
    const refreshToken = this.jwtService.signRefresh({
      sub: userAccount.getId(),
      email: userAccount.getEmail(),
    });
    const refreshTokenHash = new RefreshTokenHash(
      await this.hashService.hash(refreshToken),
    );

    const deviceInfo = DeviceInfo.create(command.deviceInfo);
    const ipInfo = IpInfo.create(command.ipInfo);
    const expiresAt = new Date(Date.now() + command.sessionTtlMs);

    await this.sessionRepo.saveForUser(
      userAccount.getId(),
      refreshTokenHash.value,
      deviceInfo.toJSON(),
      ipInfo.toJSON(),
      expiresAt,
    );

    return {
      userId: userAccount.getId(),
      email: userAccount.getEmail(),
      accessToken,
      refreshToken,
      sessionId: crypto.randomUUID(),
    };
  }
}
