import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { GrpcAuthService, GrpcAuthResponse, GrpcValidateTokenResponse } from '@org/contracts';

@Injectable()
export class AuthGrpcClient implements OnModuleInit {
  private client: GrpcAuthService;

  constructor(
    @Inject('AUTH_SERVICE') private readonly grpc: ClientGrpc,
  ) {}

  onModuleInit(): void {
    this.client = this.grpc.getService<GrpcAuthService>('AuthService');
  }

  async login(email: string, password: string): Promise<GrpcAuthResponse> {
    return firstValueFrom(this.client.Login({ email, password }));
  }

  async register(email: string, password: string, name: string): Promise<GrpcAuthResponse> {
    return firstValueFrom(this.client.Register({ email, password, name }));
  }

  async validateToken(token: string): Promise<GrpcValidateTokenResponse> {
    return firstValueFrom(this.client.ValidateToken({ token }));
  }

  async refreshToken(refreshToken: string): Promise<GrpcAuthResponse> {
    return firstValueFrom(this.client.RefreshToken({ refreshToken }));
  }
}
