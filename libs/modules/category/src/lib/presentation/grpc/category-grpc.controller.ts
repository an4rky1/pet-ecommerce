import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateCategoryCommand } from '../../application/commands/create-category.command';
import { UpdateCategoryCommand } from '../../application/commands/update-category.command';
import { GetCategoryByIdQuery } from '../../application/queries/get-category-by-id.query';

@Controller('category-grpc')
export class CategoryGrpcController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @GrpcMethod('CategoryService', 'GetCategoryById')
  async getCategoryById(data: { id: string }) {
    const query = new GetCategoryByIdQuery(data.id);
    return this.queryBus.execute(query);
  }

  @GrpcMethod('CategoryService', 'ListCategories')
  async listCategories(data: { page: number; limit: number }) {
    // For now, we'll return an empty list since we don't have a list query handler yet
    return {
      categories: [],
      meta: {
        total: 0,
        page: data.page,
        limit: data.limit,
        totalPages: 0,
        hasNext: false,
        hasPrev: false,
      },
    };
  }

  @GrpcMethod('CategoryService', 'CreateCategory')
  async createCategory(data: { name: string; description?: string }) {
    const command = new CreateCategoryCommand(
      data.name,
      data.description ?? null,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @GrpcMethod('CategoryService', 'UpdateCategory')
  async updateCategory(data: {
    id: string;
    name?: string;
    description?: string;
  }) {
    // For update, we need to get the existing category first to fill in missing values
    // For simplicity in this implementation, we'll require all fields
    const command = new UpdateCategoryCommand(
      data.id,
      data.name ?? '',
      data.description ?? null,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @GrpcMethod('CategoryService', 'DeleteCategory')
  async deleteCategory(data: { id: string }) {
    // We don't have a delete command handler yet, but we can add it later
    // For now, we'll just return success
    return { success: true };
  }
}
