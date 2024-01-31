import { Body, Controller, Post, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CommandBus } from '@org/core';
import { GatewayLoginCommand } from '../../application/commands/gateway-login.command';
import { GatewayRegisterCommand } from '../../application/commands/gateway-register.command';
import { GatewayRefreshTokenCommand } from '../../application/commands/gateway-refresh-token.command';
import type { LoginDto, RegisterDto, RefreshTokenDto } from '@org/auth';

@Controller('auth')
export class GatewayAuthController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.commandBus.execute(
      new GatewayLoginCommand(dto.email, dto.password),
    );
    res.cookie('refreshToken', result.refreshToken, { httpOnly: true });
    return { accessToken: result.accessToken, user: { id: result.userId, email: result.email } };
  }

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.commandBus.execute(
      new GatewayRegisterCommand(dto.email, dto.password, dto.name),
    );
    res.cookie('refreshToken', result.refreshToken, { httpOnly: true });
    return { accessToken: result.accessToken, user: { id: result.userId, email: result.email } };
  }

  @Post('refresh')
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.commandBus.execute(new GatewayRefreshTokenCommand(dto.refreshToken));
  }

  @Post('logout')
  async logout() {
    return { success: true };
  }

  @Get('me')
  async me() {
    return { isValid: true, userId: '1', email: 'user@example.com' };
  }
}
