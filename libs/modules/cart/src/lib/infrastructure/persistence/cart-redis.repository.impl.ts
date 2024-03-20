import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '@org/core';
import { ICartRepository } from '../../domain/ports/cart-repository.port';
import { Cart } from '../../domain/aggregates/cart.aggregate';
import { CartItem } from '../../domain/aggregates/cart-item';
import { CartItemId } from '../../domain/value-objects/cart-item-id.vo';

@Injectable()
export class CartRedisRepository implements ICartRepository {
  private readonly logger = new Logger(CartRedisRepository.name);
  private readonly cartKeyPrefix = 'cart:';
  private readonly cartItemsKeyPrefix = 'cart:items:';

  constructor(private readonly redisService: RedisService) {
    this.logger.log('CartRedisRepository initialized');
  }

  private getCartKey(cartId: string): string {
    return `${this.cartKeyPrefix}${cartId}`;
  }

  private getCartItemsKey(cartId: string): string {
    return `${this.cartItemsKeyPrefix}${cartId}`;
  }

  async findById(id: string): Promise<Cart | null> {
    const cartData = await this.redisService.get<{
      id: string;
      userId: string;
      totalItems: number;
      totalPrice: number;
      createdAt: string;
      updatedAt: string;
    }>(this.getCartKey(id));
    if (!cartData) return null;

    const cartItems = await this.getCartItems(id);
    const cart = Cart.create(cartData.userId);
    // Reconstruct cart with saved items (items are added via addItem which updates totals)
    for (const item of cartItems) {
      cart.addItem(item);
    }

    return cart;
  }

  async findByUserId(userId: string): Promise<Cart | null> {
    const keys = await this.redisService
      .getClient()
      .keys(`${this.cartKeyPrefix}*`);
    for (const key of keys) {
      const cartData = await this.redisService.get<{
        id: string;
        userId: string;
        totalItems: number;
        totalPrice: number;
        createdAt: string;
        updatedAt: string;
      }>(key);
      if (cartData && cartData.userId === userId) {
        const cartItems = await this.getCartItems(cartData.id);
        const cart = Cart.create(cartData.userId);
        // Reconstruct cart with saved items
        for (const item of cartItems) {
          cart.addItem(item);
        }
        return cart;
      }
    }
    return null;
  }

  async save(cart: Cart): Promise<void> {
    await this.redisService.set(this.getCartKey(cart.getId()), {
      id: cart.getId(),
      userId: cart.getUserId(),
      totalItems: cart.getTotalItems(),
      totalPrice: cart.getTotalPrice(),
      createdAt: new Date().toISOString(),
      updatedAt: cart.getUpdatedAt().toISOString(),
    });

    // Save cart items
    const itemsKey = this.getCartItemsKey(cart.getId());
    const client = this.redisService.getClient();
    await client.del(itemsKey); // Clear existing items

    for (const item of cart.getItems()) {
      await client.hset(
        itemsKey,
        item.productId,
        JSON.stringify({
          id: item.id.toString(),
          productId: item.productId,
          productName: item.productName,
          price: item.price,
          quantity: item.quantity,
        }),
      );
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

    const itemToRemove = cart
      .getItems()
      .find((item) => item.id.toString() === itemId);
    if (!itemToRemove) {
      throw new Error('Item not found in cart');
    }

    cart.removeItem(itemToRemove.productId);
    await this.save(cart);
  }

  async updateItemQuantity(
    cartId: string,
    itemId: string,
    quantity: number,
  ): Promise<void> {
    const cart = await this.findById(cartId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    const item = cart.getItems().find((item) => item.id.toString() === itemId);
    if (!item) {
      throw new Error('Item not found in cart');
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
    const client = this.redisService.getClient();
    const itemsMap = await client.hgetall(itemsKey);
    const items: CartItem[] = [];

    for (const [, itemJson] of Object.entries(itemsMap)) {
      if (itemJson && typeof itemJson === 'string') {
        const itemData = JSON.parse(itemJson);
        items.push(
          new CartItem(
            new CartItemId(itemData.id),
            itemData.productId,
            itemData.productName,
            itemData.price,
            itemData.quantity,
          ),
        );
      }
    }

    return items;
  }
}
