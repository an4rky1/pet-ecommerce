import { Test } from '@nestjs/testing';
import { KafkaService } from '../kafka';
import { KafkaEventPublisher } from './kafka-event.publisher';

const mockKafkaService: Partial<KafkaService> = {
  emit: jest.fn(),
};

describe('KafkaEventPublisher', () => {
  let publisher: KafkaEventPublisher;
  let kafka: KafkaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        KafkaEventPublisher,
        { provide: KafkaService, useFactory: () => mockKafkaService },
      ],
    }).compile();

    publisher = module.get(KafkaEventPublisher);
    kafka = module.get(KafkaService);
  });

  it('should publish event to correct kafka topic', async () => {
    const event = {
      type: 'user.logged_in',
      aggregateId: 'user-1',
      userId: 'user-1',
      email: 'test@example.com',
      occurredAt: new Date().toISOString(),
    };

    await publisher.publish(event);

    expect(kafka.emit).toHaveBeenCalledWith(
      'auth.user.logged_in',
      expect.objectContaining({ type: 'user.logged_in' })
    );
  });

  it('should not publish event for unknown type', async () => {
    const event = {
      type: 'unknown.event',
      aggregateId: 'user-1',
      occurredAt: new Date().toISOString(),
    };

    await publisher.publish(event);

    expect(kafka.emit).not.toHaveBeenCalled();
  });

  it('should publish user created event', async () => {
    const event = {
      type: 'user.created',
      aggregateId: 'user-1',
      userId: 'user-1',
      email: 'test@example.com',
      name: 'Test User',
      occurredAt: new Date().toISOString(),
    };

    await publisher.publish(event);

    expect(kafka.emit).toHaveBeenCalledWith(
      'user.created',
      expect.objectContaining({ type: 'user.created' })
    );
  });
});
