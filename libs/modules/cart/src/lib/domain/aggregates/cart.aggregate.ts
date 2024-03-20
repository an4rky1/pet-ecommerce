import { AggregateRoot } from '@nestjs/cqrs';
import { CartId } from '../value-objects/cart-id.vo';
import { CartItem } from './cart-item';
import {
  CartItemAddedEvent,
  CartItemRemovedEvent,
  CartItemUpdatedEvent,
  CartClearedEvent,
} from '../events/cart.events';

export class Cart extends AggregateRoot {
  private constructor(
    readonly id: CartId,
    private userId: string,
    private items: CartItem[],
    private totalItems: number,
    private totalPrice: number,
    readonly createdAt: Date,
    private updatedAt: Date,
  ) {
    super();
  }

  static create(userId: string): Cart {
    const now = new Date();
    const cart = new Cart(new CartId(), userId, [], 0, 0, now, now);

    return cart;
  }

  addItem(item: CartItem): void {
    this.items.push(item);
    this.updateTotals();
    this.updatedAt = new Date();
    this.apply(
      new CartItemAddedEvent(this.id.toString(), item.productId, item.quantity),
    );
  }

  removeItem(productId: string): void {
    const itemIndex = this.items.findIndex(
      (item) => item.productId === productId,
    );
    if (itemIndex !== -1) {
      const removedItem = this.items.splice(itemIndex, 1)[0];
      this.updateTotals();
      this.updatedAt = new Date();
      this.apply(
        new CartItemRemovedEvent(
          this.id.toString(),
          productId,
          removedItem.quantity,
        ),
      );
    }
  }

  updateItemQuantity(productId: string, quantity: number): void {
    const item = this.items.find((item) => item.productId === productId);
    if (item) {
      item.updateQuantity(quantity);
      this.updateTotals();
      this.updatedAt = new Date();
      this.apply(
        new CartItemUpdatedEvent(this.id.toString(), productId, quantity),
      );
    }
  }

  clear(): void {
    this.items = [];
    this.updateTotals();
    this.updatedAt = new Date();
    this.apply(new CartClearedEvent(this.id.toString()));
  }

  private updateTotals(): void {
    this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
    this.totalPrice = this.items.reduce(
      (sum, item) => sum + item.getTotalPrice(),
      0,
    );
  }

  getId(): string {
    return this.id.toString();
  }

  getUserId(): string {
    return this.userId;
  }

  getItems(): CartItem[] {
    return [...this.items];
  }

  getTotalItems(): number {
    return this.totalItems;
  }

  getTotalPrice(): number {
    return this.totalPrice;
  }

  getUpdatedAt(): Date {
    return this.updatedAt;
  }
}
