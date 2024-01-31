import { Body, Controller, Get, Put, Delete, Param, Query } from '@nestjs/common';
import { QueryBus, CommandBus } from '@org/core';
import { GatewayGetUserByIdQuery } from '../../application/queries/gateway-get-user-by-id.query';
import { GatewayListUsersQuery } from '../../application/queries/gateway-list-users.query';
import type { UpdateUserDto } from '@org/user';

@Controller('users')
export class GatewayUserController {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  @Get()
  async list(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.queryBus.execute(new GatewayListUsersQuery(Number(page), Number(limit)));
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.queryBus.execute(new GatewayGetUserByIdQuery(id));
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.commandBus.execute({
      userId: id,
      name: dto.name,
      email: dto.email,
      avatar: dto.avatar ?? undefined,
    });
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.commandBus.execute({ userId: id });
  }
}
