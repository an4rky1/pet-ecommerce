import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { RegisterCommand, LoginCommand, LogoutCommand } from '../../application/commands';
import { ValidateTokenQuery } from '../../application/queries';

@Controller('auth-grpc')
export class AuthGrpcController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @GrpcMethod('AuthService', 'Login')
  async login(data: { email: string; password: string; deviceInfo?: any; ipInfo?: any }) {
    const command = new LoginCommand(
      data.email,
      data.password,
      data.deviceInfo,
      data.ipInfo,
    );

    const result = await this.commandBus.execute(command);
    return result;
  }

  @GrpcMethod('AuthService', 'Register')
  async register(data: { email: string; password: string }) {
    const command = new RegisterCommand(data.email, data.password);
    const result = await this.commandBus.execute(command);
    return result;
  }

  @GrpcMethod('AuthService', 'Logout')
  async logout(data: { userId: string; sessionId: string }) {
    const command = new LogoutCommand(data.userId, data.sessionId);
    await this.commandBus.execute(command);
    return { success: true };
  }

  @GrpcMethod('AuthService', 'ValidateToken')
  async validateToken(data: { token: string }) {
    const query = new ValidateTokenQuery(data.token);
    return this.queryBus.execute(query);
  }
}
