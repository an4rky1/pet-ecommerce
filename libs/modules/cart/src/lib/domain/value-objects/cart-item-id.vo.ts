import { randomUUID } from 'crypto';

export class CartItemId {
  readonly value: string;

  constructor(value?: string) {
    this.value = value ?? randomUUID();
  }

  equals(other: CartItemId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}