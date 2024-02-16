import { DomainEvent } from '../events';

export const IDomainEventPublisher = Symbol('IDomainEventPublisher');

export interface IDomainEventPublisher {
  publish(event: DomainEvent): Promise<void>;
  publishMany(events: DomainEvent[]): Promise<void>;
}
