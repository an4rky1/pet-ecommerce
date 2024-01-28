import { Injectable } from '@nestjs/common';
import { ICommandHandler, IEventPublisher } from '@org/core';
import { RefreshTokenCommand } from '../commands/refresh-token.command';
import { JwtTokenService } from '../../application/services';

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

    await this.eventPublisher.publish({
      type: 'user.token_refreshed',
      userId: payload.sub,
      timestamp: new Date(),
      ip: command.ip,
      userAgent: command.userAgent,
    });

    return { accessToken, refreshToken };
  }
}
