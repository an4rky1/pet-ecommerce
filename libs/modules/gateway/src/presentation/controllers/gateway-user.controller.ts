import { Body, Controller, Get, Post, Put, Delete, Param, Query } from '@nestjs/common';
import { UserGrpcClient, GrpcUser } from '../../infrastructure/clients/user-grpc.client';
import { UpdateUserDto } from '@org/user';

@Controller('users')
export class GatewayUserController {
  constructor(private readonly userGrpcClient: UserGrpcClient) {}

  @Get()
  async list(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.userGrpcClient.listUsers(Number(page), Number(limit)).toPromise();
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.userGrpcClient.getUserById(id).toPromise();
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.userGrpcClient.updateUser(id, dto).toPromise();
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.userGrpcClient.deleteUser(id).toPromise();
  }
}
