import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { UserService } from '../../application/services/user.service';

@Controller()
export class UserGrpcController {
  constructor(private readonly userService: UserService) {}

  @GrpcMethod('UserService', 'GetUser')
  async getUser(data: { email: string }) {
    const user = await this.userService.findByEmail(data.email);
    if (!user) return { id: '', email: '', name: '', createdAt: '', updatedAt: '' };
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  @GrpcMethod('UserService', 'GetUserById')
  async getUserById(data: { id: string }) {
    const user = await this.userService.findById(data.id);
    if (!user) return { id: '', email: '', name: '', createdAt: '', updatedAt: '' };
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  @GrpcMethod('UserService', 'UpdateUser')
  async updateUser(data: { id: string; name?: string; email?: string; avatar?: string }) {
    const user = await this.userService.update(data.id, {
      name: data.name,
      email: data.email,
      avatar: data.avatar,
    });
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  @GrpcMethod('UserService', 'DeleteUser')
  async deleteUser(data: { id: string }) {
    const success = await this.userService.delete(data.id);
    return { success };
  }

  @GrpcMethod('UserService', 'ListUsers')
  async listUsers(data: { page: number; limit: number }) {
    const { users, total } = await this.userService.list(data.page, data.limit);
    return {
      users: users.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        avatar: u.avatar,
        createdAt: u.createdAt.toISOString(),
        updatedAt: u.updatedAt.toISOString(),
      })),
      total,
      page: data.page,
      limit: data.limit,
    };
  }
}
