import { Injectable } from '@nestjs/common';
import { UserCredentials } from '../../domain/entities';
import { LoginDto, RegisterDto, RefreshTokenDto } from '../dtos/auth.dtos';

@Injectable()
export class AuthService {
  async login(dto: LoginDto): Promise<{ accessToken: string; refreshToken: string; user: UserCredentials }> {
    return {
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      user: {
        id: '1',
        email: dto.email,
        passwordHash: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    };
  }

  async register(dto: RegisterDto): Promise<{ accessToken: string; refreshToken: string; user: UserCredentials }> {
    return {
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      user: {
        id: '1',
        email: dto.email,
        passwordHash: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    };
  }

  async refreshToken(dto: RefreshTokenDto): Promise<{ accessToken: string; refreshToken: string }> {
    return {
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
    };
  }

  async validateToken(token: string): Promise<{ isValid: boolean; userId: string }> {
    return { isValid: token.length > 0, userId: '1' };
  }
}
