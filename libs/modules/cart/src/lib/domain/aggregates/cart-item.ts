import { CartItemId } from '../value-objects/cart-item-id.vo';

export class CartItem {
  readonly id: CartItemId;
  readonly productId: string;
  readonly productName: string;
  readonly price: number;
  quantity: number;

  constructor(
    id: CartItemId,
    productId: string,
    productName: string,
    price: number,
    quantity: number
  ) {
    this.id = id;
    this.productId = productId;
    this.productName = productName;
    this.price = price;
    this.quantity = quantity;
  }

  updateQuantity(quantity: number): void {
    this.quantity = quantity;
  }

  getTotalPrice(): number {
    return this.price * this.quantity;
  }
}

