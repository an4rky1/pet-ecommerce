import { Injectable, Inject } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { LogoutCommand } from '../commands/logout.command';
import { ISessionRepository } from '../../domain/ports';
import { AUTH_EVENT_TYPES, UserLoggedOutEvent } from '@org/contracts';

@Injectable()
export class LogoutCommandHandler
  implements ICommandHandler<LogoutCommand, void>
{
  constructor(
    @Inject(ISessionRepository) private readonly sessionRepo: ISessionRepository,
    @Inject(IEventPublisher) private readonly eventPublisher: IEventPublisher
  ) {}

  async execute(command: LogoutCommand): Promise<void> {
    if (command.refreshToken) {
      const session = await this.sessionRepo.findByRefreshToken(
        command.refreshToken
      );
      if (session) {
        await this.sessionRepo.revoke(session.id);
      }
    } else {
      await this.sessionRepo.revokeByUserId(command.userId);
    }

    const event: UserLoggedOutEvent = {
      type: AUTH_EVENT_TYPES.USER_LOGGED_OUT,
      aggregateId: command.userId,
      userId: command.userId,
      occurredAt: new Date().toISOString(),
    };
    await this.eventPublisher.publish(event);
  }
}
