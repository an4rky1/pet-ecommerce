import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { GrpcUserService, GrpcUserResponse, GrpcListUsersResponse, GrpcDeleteUserResponse } from '@org/contracts';

@Injectable()
export class UserGrpcClient implements OnModuleInit {
  private client: GrpcUserService;

  constructor(
    @Inject('USER_SERVICE') private readonly grpc: ClientGrpc,
  ) {}

  onModuleInit(): void {
    this.client = this.grpc.getService<GrpcUserService>('UserService');
  }

  async getUserById(id: string): Promise<GrpcUserResponse> {
    return firstValueFrom(this.client.GetUserById({ id }));
  }

  async getUserByEmail(email: string): Promise<GrpcUserResponse> {
    return firstValueFrom(this.client.GetUser({ email }));
  }

  async updateUser(id: string, data: { name?: string; email?: string; avatar?: string }): Promise<GrpcUserResponse> {
    return firstValueFrom(this.client.UpdateUser({ id, ...data }));
  }

  async deleteUser(id: string): Promise<GrpcDeleteUserResponse> {
    return firstValueFrom(this.client.DeleteUser({ id }));
  }

  async listUsers(page: number, limit: number): Promise<GrpcListUsersResponse> {
    return firstValueFrom(this.client.ListUsers({ page, limit }));
  }
}
