import { Body, Controller, Post, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from '../../application/services/auth.service';
import type {
  LoginDto,
  RegisterDto,
  RefreshTokenDto,
} from '../../application/dtos/auth.dtos';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.login(dto);
    res.cookie('refreshToken', result.refreshToken, { httpOnly: true });
    return { accessToken: result.accessToken, user: result.user };
  }

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.register(dto);
    res.cookie('refreshToken', result.refreshToken, { httpOnly: true });
    return { accessToken: result.accessToken, user: result.user };
  }

  @Post('refresh')
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto);
  }

  @Post('logout')
  async logout() {
    return { success: true };
  }

  @Get('me')
  async me() {
    return this.authService.validateToken('');
  }
}
