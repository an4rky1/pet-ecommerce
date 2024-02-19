import { Injectable } from '@nestjs/common';
import { KafkaService } from '@org/core';
import { EVENT_TO_TOPIC, KafkaTopic } from '@org/contracts';
import { DomainEvent } from '../../domain/events';

@Injectable()
export class KafkaEventPublisher {
  constructor(private readonly kafka: KafkaService) {}

  async publish(event: DomainEvent): Promise<void> {
    const topic = EVENT_TO_TOPIC[event.type] as KafkaTopic | undefined;
    if (!topic) {
      return;
    }

    await this.kafka.emit(topic, event as Record<string, unknown>);
  }
}
