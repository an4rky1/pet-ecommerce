import { Body, Controller, Get, Put, Delete, Param, Query } from '@nestjs/common';
import { lastValueFrom } from 'rxjs';
import { UserGrpcClient } from '../../infrastructure/clients/user-grpc.client';
import type { UpdateUserDto } from '@org/user';

@Controller('users')
export class GatewayUserController {
  constructor(private readonly userGrpcClient: UserGrpcClient) {}

  @Get()
  async list(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    const result = await lastValueFrom(
      this.userGrpcClient.listUsers(Number(page), Number(limit)),
    ).catch(() => undefined);
    return result ?? { users: [], total: 0, page: Number(page), limit: Number(limit) };
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return lastValueFrom(this.userGrpcClient.getUserById(id)).catch(() => undefined);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return lastValueFrom(
      this.userGrpcClient.updateUser(id, {
        name: dto.name,
        email: dto.email,
        avatar: dto.avatar ?? undefined,
      }),
    ).catch(() => undefined);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return lastValueFrom(this.userGrpcClient.deleteUser(id)).catch(() => undefined);
  }
}
