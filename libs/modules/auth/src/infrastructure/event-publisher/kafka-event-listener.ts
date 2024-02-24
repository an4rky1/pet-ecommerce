import { Injectable, OnModuleInit } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { KafkaEventPublisher } from './kafka-event-publisher.impl';
import { DomainEvent } from '../../domain/events';

@Injectable()
export class KafkaEventListener implements OnModuleInit {
  constructor(
    private readonly eventBus: EventBus,
    private readonly kafkaPublisher: KafkaEventPublisher,
  ) {}

  onModuleInit() {
    const kafkaEventTypes = [
      'user.registered',
      'user.deactivated',
      'user.password_changed',
    ];

    this.eventBus.subscribe((event: DomainEvent) => {
      if (kafkaEventTypes.includes(event.type)) {
        this.kafkaPublisher.publish(event);
      }
    });
  }
}
