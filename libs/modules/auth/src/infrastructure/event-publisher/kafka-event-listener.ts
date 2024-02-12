import { Injectable, OnModuleInit } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { KafkaEventPublisher } from './kafka-event-publisher.impl';
import { UserRegisteredEvent, UserDeactivatedEvent, PasswordChangedEvent } from '../../domain/events';

@Injectable()
export class KafkaEventListener implements OnModuleInit {
  constructor(
    private readonly eventBus: EventBus,
    private readonly kafkaPublisher: KafkaEventPublisher,
  ) {}

  onModuleInit() {
    const kafkaEvents = [
      UserRegisteredEvent,
      UserDeactivatedEvent,
      PasswordChangedEvent,
    ];

    kafkaEvents.forEach(event => {
      this.eventBus.ofType(event).subscribe((evt) =>
        this.kafkaPublisher.publish(evt),
      );
    });
  }
}
