import { Injectable } from '@nestjs/common';
import { IEventHandler } from '@nestjs/cqrs';
import {
  CategoryCreatedEvent,
  CategoryUpdatedEvent,
  CategoryDeactivatedEvent,
} from '../../domain/events/category.events';

@Injectable()
export class CategoryEventConsumer
  implements
    IEventHandler<CategoryCreatedEvent>,
    IEventHandler<CategoryUpdatedEvent>,
    IEventHandler<CategoryDeactivatedEvent>
{
  async handle(
    event:
      | CategoryCreatedEvent
      | CategoryUpdatedEvent
      | CategoryDeactivatedEvent,
  ) {
    console.log('Category event:', event);
  }
}
