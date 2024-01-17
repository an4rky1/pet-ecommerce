import { KafkaService } from './kafka.service';

jest.mock('kafkajs', () => {
  const mockProducer = {
    connect: jest.fn().mockResolvedValue(undefined),
    disconnect: jest.fn().mockResolvedValue(undefined),
    send: jest.fn().mockResolvedValue(undefined),
  };

  const mockConsumer = {
    connect: jest.fn().mockResolvedValue(undefined),
    disconnect: jest.fn().mockResolvedValue(undefined),
    subscribe: jest.fn().mockResolvedValue(undefined),
    run: jest.fn().mockResolvedValue(undefined),
  };

  return {
    Kafka: jest.fn().mockImplementation(() => ({
      producer: jest.fn().mockReturnValue(mockProducer),
      consumer: jest.fn().mockReturnValue(mockConsumer),
    })),
  };
});

describe('KafkaService', () => {
  let service: KafkaService;

  beforeEach(() => {
    service = new KafkaService({
      brokers: ['localhost:9092'],
      clientId: 'test-client',
      groupId: 'test-group',
    });
  });

  afterEach(async () => {
    await service.onModuleDestroy();
  });

  it('should connect producer on module init', async () => {
    const kafkaService = service as unknown as Record<string, unknown>;
    const producer = kafkaService['producer'] as { connect: jest.Mock };

    await service.onModuleInit();

    expect(producer.connect).toHaveBeenCalled();
  });

  it('should send message to topic', async () => {
    await service.onModuleInit();

    await service.send('test-topic', { value: JSON.stringify({ foo: 'bar' }) });

    const kafkaService = service as unknown as Record<string, unknown>;
    const producer = kafkaService['producer'] as { send: jest.Mock };
    expect(producer.send).toHaveBeenCalledWith({
      topic: 'test-topic',
      messages: [{ value: '{"foo":"bar"}' }],
    });
  });

  it('should emit serialized data', async () => {
    await service.onModuleInit();

    await service.emit('user.created', { id: '1', name: 'test' });

    const kafkaService = service as unknown as Record<string, unknown>;
    const producer = kafkaService['producer'] as { send: jest.Mock };
    expect(producer.send).toHaveBeenCalledWith({
      topic: 'user.created',
      messages: [{ value: '{"id":"1","name":"test"}' }],
    });
  });

  it('should register topic handler', () => {
    const handler = jest.fn();
    service.subscribe('test-topic', handler);

    const kafkaService = service as unknown as Record<string, unknown>;
    const handlers = kafkaService['handlers'] as Map<string, jest.Mock>;
    expect(handlers.get('test-topic')).toBe(handler);
  });
});
