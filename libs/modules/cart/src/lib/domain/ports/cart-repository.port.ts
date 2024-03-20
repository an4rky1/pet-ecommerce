import type { Cart } from '../aggregates/cart.aggregate';
import type { CartItem } from '../aggregates/cart-item';

export const ICartRepository = Symbol('ICartRepository');

export interface ICartRepository {
  findById(id: string): Promise<Cart | null>;
  findByUserId(userId: string): Promise<Cart | null>;
  save(cart: Cart): Promise<void>;
  update(cart: Cart): Promise<void>;
  delete(id: string): Promise<void>;
  addItem(item: CartItem): Promise<void>;
  removeItem(cartId: string, itemId: string): Promise<void>;
  updateItemQuantity(
    cartId: string,
    itemId: string,
    quantity: number,
  ): Promise<void>;
  clearCart(cartId: string): Promise<void>;
}
