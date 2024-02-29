import { Injectable } from '@nestjs/common';
import { KafkaProducerService, buildMessageHeaders } from '@org/core';
import { EVENT_TO_TOPIC, KafkaTopic } from '@org/contracts';
import { IDomainEventPublisher } from '../../../domain/ports/event-publisher.port';
import { DomainEvent } from '../../../domain/events';

@Injectable()
export class KafkaEventPublisher implements IDomainEventPublisher {
  constructor(private readonly producer: KafkaProducerService) {}

  async publish(event: DomainEvent): Promise<void> {
    const topic = EVENT_TO_TOPIC[event.type] as KafkaTopic | undefined;
    if (!topic) {
      return;
    }

    const headers = buildMessageHeaders(
      event.type,
      undefined,
      undefined,
      'auth-service',
    );

    await this.producer.emit(
      topic,
      event as unknown as Record<string, unknown>,
      headers,
    );
  }

  async publishMany(events: DomainEvent[]): Promise<void> {
    for (const event of events) {
      await this.publish(event);
    }
  }
}
