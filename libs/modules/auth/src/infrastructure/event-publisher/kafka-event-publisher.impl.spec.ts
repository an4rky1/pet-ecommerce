import { Test, TestingModule } from '@nestjs/testing';
import { KafkaEventPublisher } from './kafka-event-publisher.impl';
import { UserRegisteredEvent } from '../../domain/events';

describe('KafkaEventPublisher', () => {
  let publisher: KafkaEventPublisher;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [KafkaEventPublisher],
    }).compile();

    publisher = module.get<KafkaEventPublisher>(KafkaEventPublisher);
  });

  it('should publish single event', async () => {
    const event = new UserRegisteredEvent('user-123', 'test@example.com');
    const spy = jest.spyOn(console, 'log').mockImplementation();

    await publisher.publish(event);

    expect(spy).toHaveBeenCalledWith('[Kafka] Publishing:', 'user.registered', event);
    spy.mockRestore();
  });

  it('should publish many events', async () => {
    const events = [
      new UserRegisteredEvent('user-1', 'user1@example.com'),
      new UserRegisteredEvent('user-2', 'user2@example.com'),
    ];
    const spy = jest.spyOn(console, 'log').mockImplementation();

    await publisher.publishMany(events);

    expect(spy).toHaveBeenCalledTimes(2);
    spy.mockRestore();
  });
});
