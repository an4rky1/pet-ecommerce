import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
  RegisterCommand,
  LoginCommand,
  LogoutCommand,
} from '../../application/commands';

@Controller('auth')
export class AuthRestController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post('register')
  @HttpCode(HttpStatus.OK)
  async register(@Body() body: { email: string; password: string }) {
    const command = new RegisterCommand(body.email, body.password);
    return this.commandBus.execute(command);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: { email: string; password: string }) {
    const deviceInfo = {
      userAgent: 'unknown',
      deviceName: 'unknown',
      os: 'unknown',
      browser: 'unknown',
    };
    const ipInfo = { ip: '127.0.0.1' };

    const command = new LoginCommand(
      body.email,
      body.password,
      'temp_token',
      'temp_refresh_hash',
      deviceInfo,
      ipInfo,
    );

    return this.commandBus.execute(command);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Body() body: { userId: string; sessionId: string }) {
    const command = new LogoutCommand(body.userId, body.sessionId);
    await this.commandBus.execute(command);
    return { success: true };
  }
}
