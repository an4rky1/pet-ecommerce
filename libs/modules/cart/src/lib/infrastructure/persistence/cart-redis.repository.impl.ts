import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '@org/core';
import { ICartRepository } from '../../../domain/ports/cart-repository.port';
import { Cart } from '../../../domain/cart.aggregate';
import { CartItem } from '../../../domain/cart-item';
import { CartId } from '../../../domain/value-objects/cart-id.vo';
import { CartItemId } from '../../../domain/value-objects/cart-item-id.vo';
import { IProductQuery } from '@org/product';

@Injectable()
export class CartRedisRepository implements ICartRepository {
  private readonly logger = new Logger(CartRedisRepository.name);
  private readonly cartKeyPrefix = 'cart:';
  private readonly cartItemsKeyPrefix = 'cart:items:';

  constructor(
    private readonly redisService: RedisService,
    private readonly productQuery: IProductQuery,
  ) {
    this.logger.log('CartRedisRepository initialized');
  }

  private getCartKey(cartId: string): string {
    return `${this.cartKeyPrefix}${cartId}`;
  }

  private getCartItemsKey(cartId: string): string {
    return `${this.cartItemsKeyPrefix}${cartId}`;
  }

  async findById(id: string): Promise<Cart | null> {
    const cartData = await this.redisService.get<Cart>(this.getCartKey(id));
    if (!cartData) return null;

    const cartItems = await this.getCartItems(id);
    const cart = Cart.create(cartData.userId);
    cart.items = cartItems;
    cart.totalItems = cartData.totalItems;
    cart.totalPrice = cartData.totalPrice;

    return cart;
  }

  async findByUserId(userId: string): Promise<Cart | null> {
    // In a real implementation, we might maintain a userId -> cartId mapping
    // For simplicity, we'll scan for carts (not ideal for production but works for demo)
    // A better approach would be to maintain a separate index
    const keys = await this.redisService.getClient().keys(`${this.cartKeyPrefix}*`);
    for (const key of keys) {
      const cartData = await this.redisService.get<Cart>(key);
      if (cartData && cartData.userId === userId) {
        const cartItems = await this.getCartItems(cartData.id);
        const cart = Cart.create(cartData.userId);
        cart.id = new CartId(cartData.id);
        cart.items = cartItems;
        cart.totalItems = cartData.totalItems;
        cart.totalPrice = cartData.totalPrice;
        cart.createdAt = new Date(cartData.createdAt);
        cart.updatedAt = new Date(cartData.updatedAt);
        return cart;
      }
    }
    return null;
  }

  async save(cart: Cart): Promise<void> {
    await this.redisService.set(
      this.getCartKey(cart.id.toString()),
      {
        id: cart.id.toString(),
        userId: cart.getUserId(),
        totalItems: cart.getTotalItems(),
        totalPrice: cart.getTotalPrice(),
        createdAt: cart.createdAt.toISOString(),
        updatedAt: cart.updatedAt.toISOString(),
      }
    );

    // Save cart items
    const itemsKey = this.getCartItemsKey(cart.id.toString());
    await this.redisService.del(itemsKey); // Clear existing items

    for (const item of cart.getItems()) {
      await this.redisService.hSet(itemsKey, item.productId, JSON.stringify({
        id: item.id.toString(),
        productId: item.productId,
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
      }));
    }
  }

  async update(cart: Cart): Promise<void> {
    await this.save(cart);
  }

  async delete(id: string): Promise<void> {
    await this.redisService.del(this.getCartKey(id));
    await this.redisService.del(this.getCartItemsKey(id));
  }

  async addItem(item: CartItem): Promise<void> {
    // First, validate product exists and has stock
    const product = await this.productQuery.findById(item.productId);
    if (!product) {
      throw new Error(`Product with ID ${item.productId} not found`);
    }

    if (product.getStock() < item.quantity) {
      throw new Error(`Insufficient stock for product ${item.productId}`);
    }

    const cart = await this.findById(item.id.toString().split('-')[0]); // Assuming cartId is first part
    if (!cart) {
      throw new Error('Cart not found');
    }

    cart.addItem(item);
    await this.save(cart);
  }

  async removeItem(cartId: string, itemId: string): Promise<void> {
    const cart = await this.findById(cartId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    // Find item by productId since we don't store itemId separately in this implementation
    // This is a simplification - in practice we'd store itemId with the item
    const itemToRemove = cart.getItems().find(item => item.id.toString() === itemId);
    if (!itemToRemove) {
      throw new Error('Item not found in cart');
    }

    cart.removeItem(itemToRemove.productId);
    await this.save(cart);
  }

  async updateItemQuantity(cartId: string, itemId: string, quantity: number): Promise<void> {
    const cart = await this.findById(cartId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    const item = cart.getItems().find(item => item.id.toString() === itemId);
    if (!item) {
      throw new Error('Item not found in cart');
    }

    // Validate product stock
    const product = await this.productQuery.findById(item.productId);
    if (!product) {
      throw new Error(`Product with ID ${item.productId} not found`);
    }

    if (product.getStock() < quantity) {
      throw new Error(`Insufficient stock for product ${item.productId}`);
    }

    cart.updateItemQuantity(item.productId, quantity);
    await this.save(cart);
  }

  async clearCart(cartId: string): Promise<void> {
    const cart = await this.findById(cartId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    cart.clear();
    await this.save(cart);
  }

  private async getCartItems(cartId: string): Promise<CartItem[]> {
    const itemsKey = this.getCartItemsKey(cartId);
    const itemsMap = await this.redisService.getClient().hGetAll(itemsKey);
    const items: CartItem[] = [];

    for (const [, itemJson] of Object.entries(itemsMap)) {
      if (itemJson) {
        const itemData = JSON.parse(itemJson);
        items.push(new CartItem(
          new CartItemId(itemData.id),
          itemData.productId,
          itemData.productName,
          itemData.price,
          itemData.quantity
        ));
      }
    }

    return items;
  }
}