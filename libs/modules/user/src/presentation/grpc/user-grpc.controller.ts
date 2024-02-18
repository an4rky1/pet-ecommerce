import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateUserCommand, UpdateProfileCommand, UpdateSettingsCommand, DeactivateUserCommand } from '../../application/commands';
import { GetUserByIdQuery, GetUserByEmailQuery, ListUsersQuery } from '../../application/queries';

@Controller('user-grpc')
export class UserGrpcController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @GrpcMethod('UserService', 'GetUserById')
  async getUserById(data: { userId: string }) {
    const query = new GetUserByIdQuery(data.userId);
    return this.queryBus.execute(query);
  }

  @GrpcMethod('UserService', 'GetUserByEmail')
  async getUserByEmail(data: { email: string }) {
    const query = new GetUserByEmailQuery(data.email);
    return this.queryBus.execute(query);
  }

  @GrpcMethod('UserService', 'ListUsers')
  async listUsers(data: { page: number; limit: number }) {
    const query = new ListUsersQuery(data.page, data.limit);
    return this.queryBus.execute(query);
  }

  @GrpcMethod('UserService', 'UpdateProfile')
  async updateProfile(data: { userId: string; displayName: string; avatarUrl?: string; bio?: string }) {
    const command = new UpdateProfileCommand(data.userId, data.displayName, data.avatarUrl ?? null, data.bio ?? '');
    await this.commandBus.execute(command);
    return { success: true };
  }

  @GrpcMethod('UserService', 'UpdateSettings')
  async updateSettings(data: { userId: string; theme: string; language: string; notificationsEnabled: boolean }) {
    const command = new UpdateSettingsCommand(data.userId, data.theme, data.language, data.notificationsEnabled);
    await this.commandBus.execute(command);
    return { success: true };
  }

  @GrpcMethod('UserService', 'DeactivateUser')
  async deactivateUser(data: { userId: string }) {
    const command = new DeactivateUserCommand(data.userId);
    await this.commandBus.execute(command);
    return { success: true };
  }
}
