import { Injectable } from '@nestjs/common';
import type { IDomainEvent, IEventHandler } from './interfaces/event.interface';

@Injectable()
export class EventBus {
  private handlers = new Map<string, IEventHandler<any>[]>();

  register<TEvent extends IDomainEvent>(
    eventClass: string,
    handler: IEventHandler<TEvent>,
  ) {
    const existing = this.handlers.get(eventClass) || [];
    existing.push(handler);
    this.handlers.set(eventClass, existing);
  }

  async publish<TEvent extends IDomainEvent>(event: TEvent): Promise<void> {
    const handlers = this.handlers.get(event.constructor.name) || [];
    await Promise.all(handlers.map((handler) => handler.handle(event)));
  }
}
