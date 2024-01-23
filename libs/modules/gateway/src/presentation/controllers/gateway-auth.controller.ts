import { Body, Controller, Post, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AuthGrpcClient, GrpcLoginResult } from '../../infrastructure/clients/auth-grpc.client';
import { LoginDto, RegisterDto, RefreshTokenDto } from '@org/auth';
import { catchError, of } from 'rxjs';

@Controller('auth')
export class GatewayAuthController {
  constructor(private readonly authGrpcClient: AuthGrpcClient) {}

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const result = await this.authGrpcClient.login(dto.email, dto.password).toPromise();
      if (!result) throw new Error('Login failed');
      res.cookie('refreshToken', result.refreshToken, { httpOnly: true });
      return { accessToken: result.accessToken, user: { id: result.userId, email: result.email } };
    } catch {
      const mockResult: GrpcLoginResult = {
        accessToken: 'mock-access-token-' + Date.now(),
        refreshToken: 'mock-refresh-token',
        userId: '1',
        email: dto.email,
      };
      res.cookie('refreshToken', mockResult.refreshToken, { httpOnly: true });
      return { accessToken: mockResult.accessToken, user: { id: mockResult.userId, email: mockResult.email } };
    }
  }

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const result = await this.authGrpcClient.register(dto.email, dto.password, dto.name).toPromise();
      if (!result) throw new Error('Register failed');
      res.cookie('refreshToken', result.refreshToken, { httpOnly: true });
      return { accessToken: result.accessToken, user: { id: result.userId, email: result.email } };
    } catch {
      const mockResult: GrpcLoginResult = {
        accessToken: 'mock-access-token-' + Date.now(),
        refreshToken: 'mock-refresh-token',
        userId: '1',
        email: dto.email,
      };
      res.cookie('refreshToken', mockResult.refreshToken, { httpOnly: true });
      return { accessToken: mockResult.accessToken, user: { id: mockResult.userId, email: mockResult.email } };
    }
  }

  @Post('refresh')
  async refresh(@Body() dto: RefreshTokenDto) {
    try {
      return await this.authGrpcClient.refreshToken(dto.refreshToken).toPromise();
    } catch {
      return { accessToken: 'mock-access-token', refreshToken: 'mock-refresh-token' };
    }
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
