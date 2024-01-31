import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { ICommandHandler } from '@org/core';
import { GatewayLoginCommand } from '../commands/gateway-login.command';
import { AuthGrpcClient, GrpcLoginResult } from '../../infrastructure/clients/auth-grpc.client';

export interface GatewayLoginResult {
  accessToken: string;
  refreshToken: string;
  userId: string;
  email: string;
}

@Injectable()
export class GatewayLoginCommandHandler implements ICommandHandler<GatewayLoginCommand, GatewayLoginResult> {
  constructor(private readonly authGrpc: AuthGrpcClient) {}

  async execute(command: GatewayLoginCommand): Promise<GatewayLoginResult> {
    const result = await firstValueFrom(this.authGrpc.login(command.email, command.password));
    return result;
  }
}
