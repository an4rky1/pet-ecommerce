import { AggregateRoot } from '@nestjs/cqrs';
import { ProductId } from '../value-objects/product-id.vo';
import {
  ProductCreatedEvent,
  ProductUpdatedEvent,
  ProductDeactivatedEvent,
  ProductStockUpdatedEvent,
} from '../events';

export class Product extends AggregateRoot {
  private constructor(
    readonly id: ProductId,
    private name: string,
    private description: string,
    private price: number,
    private sku: string,
    private stock: number,
    private isActive: boolean,
    readonly createdAt: Date,
    private updatedAt: Date,
  ) {
    super();
  }

  static create(
    name: string,
    description: string,
    price: number,
    sku: string,
    stock: number = 0,
  ): Product {
    const now = new Date();
    const product = new Product(
      new ProductId(),
      name,
      description,
      price,
      sku,
      stock,
      true,
      now,
      now,
    );

    product.apply(
      new ProductCreatedEvent(product.id.toString(), product.name, product.sku),
    );
    return product;
  }

  updateDetails(
    name: string,
    description: string,
    price: number,
    sku: string,
  ): void {
    this.name = name;
    this.description = description;
    this.price = price;
    this.sku = sku;
    this.updatedAt = new Date();
    this.apply(
      new ProductUpdatedEvent(this.id.toString(), this.name, this.sku),
    );
  }

  updateStock(quantity: number): void {
    this.stock = quantity;
    this.updatedAt = new Date();
    this.apply(new ProductStockUpdatedEvent(this.id.toString(), this.stock));
  }

  deactivate(): void {
    this.isActive = false;
    this.updatedAt = new Date();
    this.apply(new ProductDeactivatedEvent(this.id.toString()));
  }

  activate(): void {
    this.isActive = true;
    this.updatedAt = new Date();
    this.apply(
      new ProductUpdatedEvent(this.id.toString(), this.name, this.sku),
    );
  }

  getId(): string {
    return this.id.toString();
  }

  getName(): string {
    return this.name;
  }

  getDescription(): string {
    return this.description;
  }

  getPrice(): number {
    return this.price;
  }

  getSku(): string {
    return this.sku;
  }

  getStock(): number {
    return this.stock;
  }

  getIsActive(): boolean {
    return this.isActive;
  }

  getUpdatedAt(): Date {
    return this.updatedAt;
  }
}
