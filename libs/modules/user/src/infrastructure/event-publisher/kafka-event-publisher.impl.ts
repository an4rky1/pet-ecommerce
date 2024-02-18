import { Injectable } from '@nestjs/common';
import { KafkaService } from '@org/core';
import { EVENT_TO_TOPIC, KafkaTopic } from '@org/contracts';
import { IDomainEventPublisher } from '../../../domain/ports/event-publisher.port';
import { DomainEvent } from '../../../domain/events';

@Injectable()
export class KafkaEventPublisher implements IDomainEventPublisher {
  constructor(private readonly kafka: KafkaService) {}

  async publish(event: DomainEvent): Promise<void> {
    const topic = EVENT_TO_TOPIC[event.type] as KafkaTopic | undefined;
    if (!topic) {
      return;
    }

    await this.kafka.emit(topic, event as Record<string, unknown>);
  }

  async publishMany(events: DomainEvent[]): Promise<void> {
    for (const event of events) {
      await this.publish(event);
    }
  }
}
