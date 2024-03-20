import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { AddItemToCartCommand } from '../commands/add-item-to-cart.command';
import { ICartRepository } from '../../domain/ports/cart-repository.port';
import { ProductGrpcClient } from '../../infrastructure/clients/product-grpc.client';
import { CartItem } from '../../domain/aggregates/cart-item';
import { CartItemId } from '../../domain/value-objects/cart-item-id.vo';
import { Cart } from '../../domain/aggregates/cart.aggregate';

@CommandHandler(AddItemToCartCommand)
export class AddItemToCartHandler implements ICommandHandler<AddItemToCartCommand> {
  private readonly logger = new Logger(AddItemToCartHandler.name);

  constructor(
    @Inject(ICartRepository) private readonly cartRepo: ICartRepository,
    @Inject(ProductGrpcClient) private readonly productGrpc: ProductGrpcClient,
  ) {
    this.logger.log('AddItemToCartHandler initialized');
  }

  async execute({ userId, productId, quantity }: AddItemToCartCommand) {
    if (quantity <= 0) {
      throw new Error('Quantity must be greater than 0');
    }

    // First, validate product exists and get its details via gRPC
    const product = await this.productGrpc.getProductById(productId);
    if (!product) {
      throw new Error(`Product with ID ${productId} not found`);
    }

    if (product.stock < quantity) {
      throw new Error(`Insufficient stock for product ${productId}`);
    }

    let cart = await this.cartRepo.findByUserId(userId);
    if (!cart) {
      cart = await this.createCartIfNotExists(userId);
    }

    // Check if item already exists in cart
    const existingItem = cart
      .getItems()
      .find((item) => item.productId === productId);

    if (existingItem) {
      // Update quantity if item exists
      const newQuantity = existingItem.quantity + quantity;
      await this.cartRepo.updateItemQuantity(
        cart.getId(),
        existingItem.id.toString(),
        newQuantity,
      );
    } else {
      // Add new item with product details snapshot
      const cartItem = new CartItem(
        new CartItemId(),
        product.id,
        product.name,
        product.price,
        quantity,
      );
      await this.cartRepo.addItem(cartItem);
    }

    return { success: true };
  }

  private async createCartIfNotExists(userId: string): Promise<Cart> {
    const cart = Cart.create(userId);
    await this.cartRepo.save(cart);
    return cart;
  }
}
