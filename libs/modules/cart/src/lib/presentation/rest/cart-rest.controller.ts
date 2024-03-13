import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  AddItemToCartCommand,
  RemoveItemFromCartCommand,
  UpdateItemQuantityCommand,
  ClearCartCommand,
} from '../../application/commands';
import { GetCartByUserIdQuery } from '../../application/queries';

@Controller('cart')
export class CartRestController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':userId')
  async getCart(@Param('userId') userId: string) {
    const query = new GetCartByUserIdQuery(userId);
    return this.queryBus.execute(query);
  }

  @Post(':userId/items')
  async addItemToCart(
    @Param('userId') userId: string,
    @Body() body: { productId: string; quantity: number },
  ) {
    const command = new AddItemToCartCommand(
      userId,
      body.productId,
      body.quantity,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @Delete(':userId/items/:productId')
  async removeItemFromCart(
    @Param('userId') userId: string,
    @Param('productId') productId: string,
  ) {
    const command = new RemoveItemFromCartCommand(
      userId,
      productId,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @Put(':userId/items/:productId')
  async updateItemQuantity(
    @Param('userId') userId: string,
    @Param('productId') productId: string,
    @Body() body: { quantity: number },
  ) {
    const command = new UpdateItemQuantityCommand(
      userId,
      productId,
      body.quantity,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @Delete(':userId')
  async clearCart(@Param('userId') userId: string) {
    const command = new ClearCartCommand(userId);
    await this.commandBus.execute(command);
    return { success: true };
  }
}