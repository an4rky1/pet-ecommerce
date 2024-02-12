import { Injectable } from '@nestjs/common';
import { IDomainEventPublisher } from '../../../domain/ports/event-publisher.port';
import { DomainEvent } from '../../../domain/events';

@Injectable()
export class KafkaEventPublisher implements IDomainEventPublisher {
  async publish(event: DomainEvent): Promise<void> {
    console.log('[Kafka] Publishing:', event.type, event);
  }

  async publishMany(events: DomainEvent[]): Promise<void> {
    for (const event of events) {
      await this.publish(event);
    }
  }
}
