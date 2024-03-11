import { Injectable } from '@nestjs/common';
import { IEventHandler } from '@nestjs/cqrs';
import { CategoryCreatedEvent, CategoryUpdatedEvent, CategoryDeactivatedEvent } from '../../../domain/events';

@Injectable()
export class CategoryEventConsumer implements 
  IEventHandler<CategoryCreatedEvent>,
  IEventHandler<CategoryUpdatedEvent>,
  IEventHandler<CategoryDeactivatedEvent> {
  
  async handle(event: CategoryCreatedEvent) {
    console.log('Category created:', event);
    // Here we would typically send notifications or update other services
  }

  async handle(event: CategoryUpdatedEvent) {
    console.log('Category updated:', event);
    // Here we would typically send notifications or update other services
  }

  async handle(event: CategoryDeactivatedEvent) {
    console.log('Category deactivated:', event);
    // Here we would typically send notifications or update other services
  }
}