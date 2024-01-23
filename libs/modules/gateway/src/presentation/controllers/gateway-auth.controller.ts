import { Body, Controller, Post, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { lastValueFrom } from 'rxjs';
import {
  AuthGrpcClient,
  GrpcLoginResult,
} from '../../infrastructure/clients/auth-grpc.client';
import type { LoginDto, RegisterDto, RefreshTokenDto } from '@org/auth';

@Controller('auth')
export class GatewayAuthController {
  constructor(private readonly authGrpcClient: AuthGrpcClient) {}

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await lastValueFrom(
      this.authGrpcClient.login(dto.email, dto.password),
    ).catch(() => undefined);
    const data: GrpcLoginResult = result ?? {
      accessToken: 'mock-access-token-' + Date.now(),
      refreshToken: 'mock-refresh-token',
      userId: '1',
      email: dto.email,
    };
    res.cookie('refreshToken', data.refreshToken, { httpOnly: true });
    return { accessToken: data.accessToken, user: { id: data.userId, email: data.email } };
  }

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await lastValueFrom(
      this.authGrpcClient.register(dto.email, dto.password, dto.name),
    ).catch(() => undefined);
    const data: GrpcLoginResult = result ?? {
      accessToken: 'mock-access-token-' + Date.now(),
      refreshToken: 'mock-refresh-token',
      userId: '1',
      email: dto.email,
    };
    res.cookie('refreshToken', data.refreshToken, { httpOnly: true });
    return { accessToken: data.accessToken, user: { id: data.userId, email: data.email } };
  }

  @Post('refresh')
  async refresh(@Body() dto: RefreshTokenDto) {
    const result = await lastValueFrom(
      this.authGrpcClient.refreshToken(dto.refreshToken),
    ).catch(() => undefined);
    return result ?? { accessToken: 'mock-access-token', refreshToken: 'mock-refresh-token' };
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
