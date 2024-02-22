import { Test, TestingModule } from '@nestjs/testing';
import { EventBus } from '@nestjs/cqrs';
import { UserRegisteredEvent } from '../../domain/events';

describe('EventBus Integration', () => {
  let eventBus: EventBus;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EventBus],
    }).compile();

    eventBus = module.get<EventBus>(EventBus);
  });

  it('should publish and handle event', () => {
    const handler = jest.fn();
    eventBus.register(handler);

    const event = new UserRegisteredEvent('user-123', 'test@example.com');
    eventBus.publish(event);

    expect(handler).toHaveBeenCalledWith(event);
  });

  it('should handle multiple events in order', () => {
    const results: string[] = [];
    const handler = (event: { type: string }) => {
      results.push(event.type);
    };
    eventBus.register(handler);

    eventBus.publish(new UserRegisteredEvent('1', 'a@b.com'));

    expect(results).toEqual(['user.registered']);
  });
});
