import { AggregateRoot } from '@nestjs/cqrs';
import { CategoryId } from '../value-objects/category-id.vo';
import {
  CategoryCreatedEvent,
  CategoryUpdatedEvent,
  CategoryDeactivatedEvent,
} from '../events/category.events';

export class Category extends AggregateRoot {
  private constructor(
    readonly id: CategoryId,
    private name: string,
    private description: string | null,
    private isActive: boolean,
    readonly createdAt: Date,
    private updatedAt: Date,
  ) {
    super();
  }

  static create(name: string, description: string | null = null): Category {
    const now = new Date();
    const category = new Category(
      new CategoryId(),
      name,
      description,
      true,
      now,
      now,
    );

    category.apply(
      new CategoryCreatedEvent(category.id.toString(), category.name),
    );
    return category;
  }

  updateDetails(name: string, description: string | null): void {
    this.name = name;
    this.description = description;
    this.updatedAt = new Date();
    this.apply(new CategoryUpdatedEvent(this.id.toString(), this.name));
  }

  deactivate(): void {
    this.isActive = false;
    this.updatedAt = new Date();
    this.apply(new CategoryDeactivatedEvent(this.id.toString()));
  }

  activate(): void {
    this.isActive = true;
    this.updatedAt = new Date();
    this.apply(new CategoryUpdatedEvent(this.id.toString(), this.name));
  }

  getId(): string {
    return this.id.toString();
  }

  getName(): string {
    return this.name;
  }

  getDescription(): string | null {
    return this.description;
  }

  getIsActive(): boolean {
    return this.isActive;
  }

  getUpdatedAt(): Date {
    return this.updatedAt;
  }
}
