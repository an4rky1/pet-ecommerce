import { Injectable, OnModuleInit } from '@nestjs/common';
import { GrpcClientService } from '@org/core';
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

@Injectable()
export class UserGrpcClient implements OnModuleInit {
  private userService: Record<string, (...args: unknown[]) => unknown> = {};

  constructor(private readonly grpcClient: GrpcClientService) {}

  onModuleInit(): void {
    this.userService = this.grpcClient.getService<Record<string, (...args: unknown[]) => unknown>>('UserService');
  }

  getUserById(id: string): Observable<GrpcUser> {
    return this.userService.GetUserById({ id }) as Observable<GrpcUser>;
  }

  getUserByEmail(email: string): Observable<GrpcUser> {
    return this.userService.GetUser({ email }) as Observable<GrpcUser>;
  }

  updateUser(id: string, data: { name?: string; email?: string; avatar?: string }): Observable<GrpcUser> {
    return this.userService.UpdateUser({ id, ...data }) as Observable<GrpcUser>;
  }

  deleteUser(id: string): Observable<{ success: boolean }> {
    return this.userService.DeleteUser({ id }) as Observable<{ success: boolean }>;
  }

  listUsers(page: number, limit: number): Observable<GrpcListUsersResult> {
    return this.userService.ListUsers({ page, limit }) as Observable<GrpcListUsersResult>;
  }
}
