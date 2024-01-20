import { Body, Controller, Post, Get, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthGrpcClient, GrpcLoginResult } from '../../infrastructure/clients/auth-grpc.client';
import { LoginDto, RegisterDto, RefreshTokenDto } from '@org/auth';

@Controller('auth')
export class GatewayAuthController {
  constructor(private readonly authGrpcClient: AuthGrpcClient) {}

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authGrpcClient.login(dto.email, dto.password).toPromise();
    if (!result) throw new Error('Login failed');
    res.cookie('refreshToken', result.refreshToken, { httpOnly: true });
    return { accessToken: result.accessToken, user: { id: result.userId, email: result.email } };
  }

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authGrpcClient.register(dto.email, dto.password, dto.name).toPromise();
    if (!result) throw new Error('Register failed');
    res.cookie('refreshToken', result.refreshToken, { httpOnly: true });
    return { accessToken: result.accessToken, user: { id: result.userId, email: result.email } };
  }

  @Post('refresh')
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.authGrpcClient.refreshToken(dto.refreshToken).toPromise();
  }

  @Post('logout')
  async logout() {
    return { success: true };
  }

  @Get('me')
  async me(@Req() req: Request) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return { isValid: false };
    return this.authGrpcClient.validateToken(token).toPromise();
  }
}
