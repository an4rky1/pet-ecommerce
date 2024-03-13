import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  AddItemToCartCommand,
  RemoveItemFromCartCommand,
  UpdateItemQuantityCommand,
} from '../../application/commands';
import { GetCartByUserIdQuery } from '../../application/queries';

@Controller('cart-grpc')
export class CartGrpcController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @GrpcMethod('CartService', 'GetCartByUserId')
  async getCartByUserId(data: { userId: string }) {
    const query = new GetCartByUserIdQuery(data.userId);
    return this.queryBus.execute(query);
  }

  @GrpcMethod('CartService', 'AddItemToCart')
  async addItemToCart(data: { 
    userId: string; 
    productId: string;
    quantity: number;
  }) {
    const command = new AddItemToCartCommand(
      data.userId,
      data.productId,
      data.quantity,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @GrpcMethod('CartService', 'RemoveItemFromCart')
  async removeItemFromCart(data: { 
    userId: string; 
    productId: string;
  }) {
    const command = new RemoveItemFromCartCommand(
      data.userId,
      data.productId,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @GrpcMethod('CartService', 'UpdateItemQuantity')
  async updateItemQuantity(data: { 
    userId: string; 
    productId: string;
    quantity: number;
  }) {
    const command = new UpdateItemQuantityCommand(
      data.userId,
      data.productId,
      data.quantity,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @GrpcMethod('CartService', 'ClearCart')
  async clearCart(data: { userId: string }) {
    // We need to create a clear cart command handler
    // For now, we'll just return success
    return { success: true };
  }
}