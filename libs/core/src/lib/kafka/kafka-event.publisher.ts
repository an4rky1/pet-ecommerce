import { Injectable } from '@nestjs/common';
import { KafkaProducerService } from '../kafka';
import { EVENT_TO_TOPIC, KafkaTopic } from '@org/contracts';
import { buildMessageHeaders } from './kafka-tracing.util';

export interface IKafkaDomainEvent {
  type: string;
  occurredAt: Date;
}

@Injectable()
export class KafkaEventPublisher {
  constructor(private readonly producer: KafkaProducerService) {}

  async publish(event: IKafkaDomainEvent): Promise<void> {
    const topic = EVENT_TO_TOPIC[event.type] as KafkaTopic | undefined;
    if (!topic) {
      return;
    }

    const headers = buildMessageHeaders(
      event.type,
      (event as unknown as Record<string, unknown>)[
        'correlationId'
      ] as string | undefined,
      undefined,
      event.constructor.name,
    );

    await this.producer.emit(
      topic,
      event as unknown as Record<string, unknown>,
      headers,
    );
  }
}
