import { Injectable } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { RefreshTokenCommand } from '../commands/refresh-token.command';
import { JwtTokenService } from '../../application/services';
import { AUTH_EVENT_TYPES, TokenRefreshedEvent } from '@org/contracts';

export interface RefreshTokenResult {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class RefreshTokenCommandHandler implements ICommandHandler<RefreshTokenCommand, RefreshTokenResult> {
  constructor(
    private readonly jwtTokenService: JwtTokenService,
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(command: RefreshTokenCommand): Promise<RefreshTokenResult> {
    const payload = this.jwtTokenService.verifyRefreshToken(command.refreshToken);

    const user = { id: payload.sub, email: payload.email } as any;
    const accessToken = this.jwtTokenService.generateAccessToken(user);
    const refreshToken = this.jwtTokenService.generateRefreshToken(user);

    const event: TokenRefreshedEvent = {
      type: AUTH_EVENT_TYPES.TOKEN_REFRESHED,
      aggregateId: payload.sub,
      userId: payload.sub,
      ip: command.ip,
      userAgent: command.userAgent,
      occurredAt: new Date().toISOString(),
    };
    await this.eventPublisher.publish(event);

    return { accessToken, refreshToken };
  }
}
