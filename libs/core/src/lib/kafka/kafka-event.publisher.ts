import { Injectable } from '@nestjs/common';
import { KafkaService } from '../kafka';
import { EVENT_TO_TOPIC, KafkaTopic, DomainEvent } from '@org/contracts';

@Injectable()
export class KafkaEventPublisher {
  constructor(private readonly kafka: KafkaService) {}

  async publish<T extends DomainEvent>(event: T): Promise<void> {
    const topic = EVENT_TO_TOPIC[event.type];
    if (!topic) {
      return;
    }

    await this.kafka.emit(topic, event as Record<string, unknown>);
  }
}
