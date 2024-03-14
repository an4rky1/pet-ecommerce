export class OrderItem {
  readonly productId: string;
  readonly productName: string;
  readonly price: number;
  readonly quantity: number;

  constructor(
    productId: string,
    productName: string,
    price: number,
    quantity: number,
  ) {
    this.productId = productId;
    this.productName = productName;
    this.price = price;
    this.quantity = quantity;
  }

  getTotalPrice(): number {
    return this.price * this.quantity;
  }
}