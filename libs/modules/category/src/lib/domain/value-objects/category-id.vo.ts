import { randomUUID } from 'crypto';

export class CategoryId {
  readonly value: string;

  constructor(value?: string) {
    this.value = value ?? randomUUID();
  }

  equals(other: CategoryId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}