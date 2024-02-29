import { Injectable } from '@nestjs/common';
import { KafkaProducerService, buildMessageHeaders } from '@org/core';
import { EVENT_TO_TOPIC, KafkaTopic } from '@org/contracts';

@Injectable()
export class KafkaEventPublisher {
  constructor(private readonly producer: KafkaProducerService) {}

  async publish(event: Record<string, unknown>): Promise<void> {
    const topic = EVENT_TO_TOPIC[event['type'] as string] as KafkaTopic | undefined;
    if (!topic) {
      return;
    }

    const headers = buildMessageHeaders(
      event['type'] as string,
      undefined,
      undefined,
      'notification-service',
    );

    await this.producer.emit(topic, event, headers);
  }
}
