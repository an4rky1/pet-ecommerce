import { Test, TestingModule } from '@nestjs/testing';
import { KafkaErrorHandlingConsumer } from './kafka-error-handling.consumer';
import { KafkaService } from './kafka.service';

describe('KafkaErrorHandlingConsumer', () => {
  let consumer: KafkaErrorHandlingConsumer;
  let mockKafka: jest.Mocked<KafkaService>;

  beforeEach(async () => {
    mockKafka = {
      subscribe: jest.fn(),
      startConsumer: jest.fn(),
    } as unknown as jest.Mocked<KafkaService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        KafkaErrorHandlingConsumer,
        { provide: KafkaService, useValue: mockKafka },
      ],
    }).compile();

    consumer = module.get<KafkaErrorHandlingConsumer>(KafkaErrorHandlingConsumer);
  });

  it('should subscribe and start consumer', async () => {
    const handler = jest.fn();
    consumer.subscribeWithRetry('test.topic', handler);

    expect(mockKafka.subscribe).toHaveBeenCalledWith('test.topic', expect.any(Function));
    expect(await consumer.start(['test.topic'])).toBeUndefined();
    expect(mockKafka.startConsumer).toHaveBeenCalledWith(['test.topic']);
  });

  it('should retry on failure and eventually succeed', async () => {
    const handler = jest.fn()
      .mockRejectedValueOnce(new Error('first fail'))
      .mockRejectedValueOnce(new Error('second fail'))
      .mockResolvedValueOnce(undefined);

    const subscribeFn = mockKafka.subscribe.mock.calls[0]?.[1];
    if (subscribeFn) {
      await subscribeFn({ id: '123' });
    }

    expect(handler).toHaveBeenCalledTimes(3);
  });
});
