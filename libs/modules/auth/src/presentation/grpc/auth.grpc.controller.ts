import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { AuthService } from '../../application/services/auth.service';

@Controller()
export class AuthGrpcController {
  constructor(private readonly authService: AuthService) {}

  @GrpcMethod('AuthService', 'Login')
  async login(data: { email: string; password: string }) {
    const result = await this.authService.login({ email: data.email, password: data.password });
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      userId: result.user.id,
      email: result.user.email,
    };
  }

  @GrpcMethod('AuthService', 'Register')
  async register(data: { email: string; password: string; name: string }) {
    const result = await this.authService.register({ email: data.email, password: data.password, name: data.name });
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      userId: result.user.id,
      email: result.user.email,
    };
  }

  @GrpcMethod('AuthService', 'ValidateToken')
  async validateToken(data: { token: string }) {
    const result = await this.authService.validateToken(data.token);
    return { isValid: result.isValid, userId: result.userId };
  }

  @GrpcMethod('AuthService', 'RefreshToken')
  async refreshToken(data: { refreshToken: string }) {
    const result = await this.authService.refreshToken({ refreshToken: data.refreshToken });
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    };
  }

  @GrpcMethod('AuthService', 'Logout')
  async logout(data: { userId: string }) {
    return { success: true };
  }
}
