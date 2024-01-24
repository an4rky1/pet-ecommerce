import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable } from 'rxjs';

export interface GrpcUser {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GrpcListUsersResult {
  users: GrpcUser[];
  total: number;
  page: number;
  limit: number;
}

interface UserServiceClient {
  GetUser: (data: { email: string }) => Observable<GrpcUser>;
  GetUserById: (data: { id: string }) => Observable<GrpcUser>;
  UpdateUser: (data: { id: string; name?: string; email?: string; avatar?: string }) => Observable<GrpcUser>;
  DeleteUser: (data: { id: string }) => Observable<{ success: boolean }>;
  ListUsers: (data: { page: number; limit: number }) => Observable<GrpcListUsersResult>;
}

@Injectable()
export class UserGrpcClient implements OnModuleInit {
  private client: UserServiceClient;

  constructor(
    @Inject('USER_SERVICE') private readonly grpc: ClientGrpc,
  ) {}

  onModuleInit(): void {
    this.client = this.grpc.getService<UserServiceClient>('UserService');
  }

  getUserById(id: string): Observable<GrpcUser> {
    return this.client.GetUserById({ id });
  }

  getUserByEmail(email: string): Observable<GrpcUser> {
    return this.client.GetUser({ email });
  }

  updateUser(id: string, data: { name?: string; email?: string; avatar?: string }): Observable<GrpcUser> {
    return this.client.UpdateUser({ id, ...data });
  }

  deleteUser(id: string): Observable<{ success: boolean }> {
    return this.client.DeleteUser({ id });
  }

  listUsers(page: number, limit: number): Observable<GrpcListUsersResult> {
    return this.client.ListUsers({ page, limit });
  }
}
