import { Injectable, OnModuleInit } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { KafkaEventPublisher } from './kafka-event-publisher.impl';
import { UserDeactivatedEvent } from '../../domain/events';

@Injectable()
export class KafkaEventListener implements OnModuleInit {
  constructor(
    private readonly eventBus: EventBus,
    private readonly kafkaPublisher: KafkaEventPublisher,
  ) {}

  onModuleInit() {
    this.eventBus.ofType(UserDeactivatedEvent).subscribe((event) =>
      this.kafkaPublisher.publish(event),
    );
  }
}
