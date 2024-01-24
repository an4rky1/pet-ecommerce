import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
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

interface AuthServiceClient {
  Login: (data: { email: string; password: string }) => Observable<GrpcLoginResult>;
  Register: (data: { email: string; password: string; name: string }) => Observable<GrpcLoginResult>;
  ValidateToken: (data: { token: string }) => Observable<GrpcValidateTokenResult>;
  RefreshToken: (data: { refreshToken: string }) => Observable<{ accessToken: string; refreshToken: string }>;
}

@Injectable()
export class AuthGrpcClient implements OnModuleInit {
  private client: AuthServiceClient;

  constructor(
    @Inject('AUTH_SERVICE') private readonly grpc: ClientGrpc,
  ) {}

  onModuleInit(): void {
    this.client = this.grpc.getService<AuthServiceClient>('AuthService');
  }

  login(email: string, password: string): Observable<GrpcLoginResult> {
    return this.client.Login({ email, password });
  }

  register(email: string, password: string, name: string): Observable<GrpcLoginResult> {
    return this.client.Register({ email, password, name });
  }

  validateToken(token: string): Observable<GrpcValidateTokenResult> {
    return this.client.ValidateToken({ token });
  }

  refreshToken(refreshToken: string): Observable<{ accessToken: string; refreshToken: string }> {
    return this.client.RefreshToken({ refreshToken });
  }
}
