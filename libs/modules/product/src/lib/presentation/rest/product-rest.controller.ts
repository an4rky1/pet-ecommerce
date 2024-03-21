import { Controller, Get, Post, Put, Param, Body } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateProductCommand } from '../../application/commands/create-product.command';
import { UpdateProductCommand } from '../../application/commands/update-product.command';
import { GetProductByIdQuery } from '../../application/queries/get-product-by-id.query';

@Controller('products')
export class ProductRestController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':id')
  async getProduct(@Param('id') id: string) {
    const query = new GetProductByIdQuery(id);
    return this.queryBus.execute(query);
  }

  @Post()
  async createProduct(
    @Body()
    body: {
      name: string;
      description: string;
      price: number;
      sku: string;
      stock?: number;
    },
  ) {
    const command = new CreateProductCommand(
      body.name,
      body.description,
      body.price,
      body.sku,
      body.stock ?? 0,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @Put(':id')
  async updateProduct(
    @Param('id') id: string,
    @Body()
    body: {
      name: string;
      description: string;
      price: number;
      sku: string;
    },
  ) {
    const command = new UpdateProductCommand(
      id,
      body.name,
      body.description,
      body.price,
      body.sku,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }
}
