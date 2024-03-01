import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable } from '@nestjs/common';
import { GatewayRefreshTokenCommand } from '../commands/gateway-refresh-token.command';
import { AuthGrpcClient } from '../../infrastructure/clients/auth-grpc.client';

export interface GatewayRefreshTokenResult {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
@CommandHandler(GatewayRefreshTokenCommand)
export class GatewayRefreshTokenCommandHandler implements ICommandHandler<GatewayRefreshTokenCommand, GatewayRefreshTokenResult> {
  constructor(private readonly authGrpc: AuthGrpcClient) {}

  async execute(command: GatewayRefreshTokenCommand): Promise<GatewayRefreshTokenResult> {
    return this.authGrpc.refreshToken(command.refreshToken);
  }
}
