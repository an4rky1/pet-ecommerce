import { Body, Controller, Get, Put, Delete, Param, Query } from '@nestjs/common';
import { QueryBus, CommandBus } from '@nestjs/cqrs';
import { GatewayGetProductByIdQuery } from '../../application/queries/gateway-get-product-by-id.query';
import { GatewayListProductsQuery } from '../../application/queries/gateway-list-products.query';

@Controller('products')
export class GatewayProductController {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  @Get()
  async list(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.queryBus.execute(new GatewayListProductsQuery(Number(page), Number(limit)));
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.queryBus.execute(new GatewayGetProductByIdQuery(id));
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: { name?: string; description?: string; price?: number; sku?: string }) {
    return this.commandBus.execute({
      productId: id,
      name: dto.name,
      description: dto.description,
      price: dto.price,
      sku: dto.sku,
    });
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.commandBus.execute({ productId: id });
  }
}