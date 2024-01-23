import { Injectable, OnModuleInit } from '@nestjs/common';
import { GrpcClientService } from '@org/core';
import { Observable } from 'rxjs';

export interface GrpcLoginResult {
  accessToken: string;
  refreshToken: string;
  userId: string;
  email: string;
}

export interface GrpcValidateTokenResult {
  isValid: boolean;
  userId: string;
  email: string;
}

@Injectable()
export class AuthGrpcClient implements OnModuleInit {
  private authService: Record<string, (...args: unknown[]) => unknown> = {};

  constructor(private readonly grpcClient: GrpcClientService) {}

  onModuleInit(): void {
    this.authService =
      this.grpcClient.getService<
        Record<string, (...args: unknown[]) => unknown>
      >('AuthService');
  }

  login(email: string, password: string): Observable<GrpcLoginResult> {
    return this.authService.Login({
      email,
      password,
    }) as Observable<GrpcLoginResult>;
  }

  register(
    email: string,
    password: string,
    name: string
  ): Observable<GrpcLoginResult> {
    return this.authService.Register({
      email,
      password,
      name,
    }) as Observable<GrpcLoginResult>;
  }

  validateToken(token: string): Observable<GrpcValidateTokenResult> {
    return this.authService.ValidateToken({
      token,
    }) as Observable<GrpcValidateTokenResult>;
  }

  refreshToken(
    refreshToken: string
  ): Observable<{ accessToken: string; refreshToken: string }> {
    return this.authService.RefreshToken({ refreshToken }) as Observable<{
      accessToken: string;
      refreshToken: string;
    }>;
  }
}
