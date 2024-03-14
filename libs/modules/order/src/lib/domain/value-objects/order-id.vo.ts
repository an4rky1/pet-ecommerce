import { randomUUID } from 'crypto';

export class OrderId {
  readonly value: string;

  constructor(value?: string) {
    this.value = value ?? randomUUID();
  }

  equals(other: OrderId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}