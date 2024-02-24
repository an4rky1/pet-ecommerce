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
    this.eventBus.subscribe((event: DomainEvent) => {
      if (event.type === 'user.deactivated') {
        this.kafkaPublisher.publish(event);
      }
    });
  }
}
