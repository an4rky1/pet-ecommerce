import { Injectable } from '@nestjs/common';
import { IEventHandler } from '@nestjs/cqrs';
import {
  ProductCreatedEvent,
  ProductUpdatedEvent,
  ProductDeactivatedEvent,
  ProductStockUpdatedEvent,
} from '../../domain/events/product.events';

@Injectable()
export class ProductEventConsumer
  implements
    IEventHandler<ProductCreatedEvent>,
    IEventHandler<ProductUpdatedEvent>,
    IEventHandler<ProductDeactivatedEvent>,
    IEventHandler<ProductStockUpdatedEvent>
{
  async handle(
    event:
      | ProductCreatedEvent
      | ProductUpdatedEvent
      | ProductDeactivatedEvent
      | ProductStockUpdatedEvent,
  ) {
    console.log('Product event:', event);
  }
}
