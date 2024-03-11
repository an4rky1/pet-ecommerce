import { Injectable } from '@nestjs/common';
import { IEventHandler } from '@nestjs/cqrs';
import { ProductCreatedEvent, ProductUpdatedEvent, ProductDeactivatedEvent, ProductStockUpdatedEvent } from '../../../domain/events';

@Injectable()
export class ProductEventConsumer implements 
  IEventHandler<ProductCreatedEvent>,
  IEventHandler<ProductUpdatedEvent>,
  IEventHandler<ProductDeactivatedEvent>,
  IEventHandler<ProductStockUpdatedEvent> {
  
  async handle(event: ProductCreatedEvent) {
    console.log('Product created:', event);
    // Here we would typically send notifications or update other services
  }

  async handle(event: ProductUpdatedEvent) {
    console.log('Product updated:', event);
    // Here we would typically send notifications or update other services
  }

  async handle(event: ProductDeactivatedEvent) {
    console.log('Product deactivated:', event);
    // Here we would typically send notifications or update other services
  }

  async handle(event: ProductStockUpdatedEvent) {
    console.log('Product stock updated:', event);
    // Here we would typically send notifications or update other services
  }
}