import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { GatewayRegisterCommand } from '../commands/gateway-register.command';
import { AuthGrpcClient, GrpcLoginResult } from '../../infrastructure/clients/auth-grpc.client';

export interface GatewayRegisterResult {
  accessToken: string;
  refreshToken: string;
  userId: string;
  email: string;
}

@Injectable()
@CommandHandler(GatewayRegisterCommand)
export class GatewayRegisterCommandHandler implements ICommandHandler<GatewayRegisterCommand, GatewayRegisterResult> {
  constructor(private readonly authGrpc: AuthGrpcClient) {}

  async execute(command: GatewayRegisterCommand): Promise<GatewayRegisterResult> {
    const result = await firstValueFrom(this.authGrpc.register(command.email, command.password, command.name));
    return result;
  }
}
