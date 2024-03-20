import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { UpdateItemQuantityCommand } from '../commands/update-item-quantity.command';
import { ICartRepository } from '../../domain/ports/cart-repository.port';
import { ProductGrpcClient } from '../../infrastructure/clients/product-grpc.client';

@CommandHandler(UpdateItemQuantityCommand)
export class UpdateItemQuantityHandler implements ICommandHandler<UpdateItemQuantityCommand> {
  constructor(
    @Inject(ICartRepository) private readonly cartRepo: ICartRepository,
    @Inject(ProductGrpcClient) private readonly productGrpc: ProductGrpcClient,
  ) {}

  async execute({ userId, productId, quantity }: UpdateItemQuantityCommand) {
    if (quantity < 0) {
      throw new Error('Quantity cannot be negative');
    }

    const cart = await this.cartRepo.findByUserId(userId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    if (quantity === 0) {
      // Remove item if quantity is 0
      await this.cartRepo.removeItem(cart.getId(), productId);
    } else {
      // Validate product exists and has enough stock via gRPC
      const product = await this.productGrpc.getProductById(productId);
      if (!product) {
        throw new Error(`Product with ID ${productId} not found`);
      }

      if (product.stock < quantity) {
        throw new Error(`Insufficient stock for product ${productId}`);
      }

      await this.cartRepo.updateItemQuantity(cart.getId(), productId, quantity);
    }

    return { success: true };
  }
}
