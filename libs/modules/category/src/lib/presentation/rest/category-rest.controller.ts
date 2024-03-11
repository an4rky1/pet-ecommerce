import { Controller, Get, Post, Put, Param, Body } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  CreateCategoryCommand,
  UpdateCategoryCommand,
} from '../../application/commands';
import { GetCategoryByIdQuery } from '../../application/queries';

@Controller('categories')
export class CategoryRestController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':id')
  async getCategory(@Param('id') id: string) {
    const query = new GetCategoryByIdQuery(id);
    return this.queryBus.execute(query);
  }

  @Post()
  async createCategory(@Body() body: { name: string; description?: string }) {
    const command = new CreateCategoryCommand(
      body.name,
      body.description ?? null,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @Put(':id')
  async updateCategory(
    @Param('id') id: string,
    @Body() body: { name: string; description?: string },
  ) {
    const command = new UpdateCategoryCommand(
      id,
      body.name,
      body.description ?? null,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }
}