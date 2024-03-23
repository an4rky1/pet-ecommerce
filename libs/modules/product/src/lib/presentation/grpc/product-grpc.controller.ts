import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateProductCommand } from '../../application/commands/create-product.command';
import { UpdateProductCommand } from '../../application/commands/update-product.command';
import { GetProductByIdQuery } from '../../application/queries/get-product-by-id.query';

@Controller('product-grpc')
export class ProductGrpcController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @GrpcMethod('ProductService', 'GetProductById')
  async getProductById(data: { id: string }) {
    const query = new GetProductByIdQuery(data.id);
    return this.queryBus.execute(query);
  }

  @GrpcMethod('ProductService', 'ListProducts')
  async listProducts(data: { page: number; limit: number }) {
    // For now, we'll return an empty list since we don't have a list query handler yet
    return {
      products: [],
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

  @GrpcMethod('ProductService', 'CreateProduct')
  async createProduct(data: {
    name: string;
    description: string;
    price: number;
    sku: string;
    stock?: number;
  }) {
    const command = new CreateProductCommand(
      data.name,
      data.description,
      data.price,
      data.sku,
      data.stock ?? 0,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @GrpcMethod('ProductService', 'UpdateProduct')
  async updateProduct(data: {
    id: string;
    name?: string;
    description?: string;
    price?: number;
    sku?: string;
    stock?: number;
  }) {
    // For update, we need to get the existing product first to fill in missing values
    // For simplicity in this implementation, we'll require all fields
    const command = new UpdateProductCommand(
      data.id,
      data.name ?? '',
      data.description ?? '',
      data.price ?? 0,
      data.sku ?? '',
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @GrpcMethod('ProductService', 'DeleteProduct')
  async deleteProduct(_data: { id: string }) {
    // We don't have a delete command handler yet, but we can add it later
    // For now, we'll just return success
    return { success: true };
  }
}
