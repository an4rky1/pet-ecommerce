import { Injectable } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { LogoutCommand } from '../commands/logout.command';
import { ISessionRepository } from '../../domain/ports';

@Injectable()
export class LogoutCommandHandler implements ICommandHandler<LogoutCommand, void> {
  constructor(
    private readonly sessionRepo: ISessionRepository,
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(command: LogoutCommand): Promise<void> {
    if (command.refreshToken) {
      const session = await this.sessionRepo.findByRefreshToken(command.refreshToken);
      if (session) {
        await this.sessionRepo.revoke(session.id);
      }
    } else {
      await this.sessionRepo.revokeByUserId(command.userId);
    }

    await this.eventPublisher.publish({
      type: 'user.logged_out',
      userId: command.userId,
      timestamp: new Date(),
    });
  }
}
