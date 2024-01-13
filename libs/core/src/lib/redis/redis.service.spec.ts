import { RedisService } from './redis.service';
import Redis from 'ioredis';

jest.mock('ioredis');

describe('RedisService', () => {
  let service: RedisService;
  let mockRedis: jest.Mocked<Redis>;

  beforeEach(() => {
    (Redis as jest.MockedClass<typeof Redis>).mockImplementation(
      () =>
        ({
          get: jest.fn(),
          set: jest.fn(),
          del: jest.fn(),
          exists: jest.fn(),
          ttl: jest.fn(),
          expire: jest.fn(),
          quit: jest.fn(),
        }) as unknown as Redis,
    );

    service = new RedisService({ url: 'redis://localhost:6379' });
    mockRedis = service.getClient() as jest.Mocked<Redis>;
  });

  afterEach(async () => {
    await service.onModuleDestroy();
  });

  it('should get and parse JSON value', async () => {
    mockRedis.get.mockResolvedValue(JSON.stringify({ foo: 'bar' }));

    const result = await service.get('test-key');

    expect(result).toEqual({ foo: 'bar' });
  });

  it('should return null for missing key', async () => {
    mockRedis.get.mockResolvedValue(null);

    const result = await service.get('missing');

    expect(result).toBeNull();
  });

  it('should set value with ttl', async () => {
    mockRedis.set.mockResolvedValue('OK');

    await service.set('key', { data: 1 }, 60);

    expect(mockRedis.set).toHaveBeenCalledWith('key', '{"data":1}', 'EX', 60);
  });

  it('should delete key', async () => {
    mockRedis.del.mockResolvedValue(1);

    const result = await service.del('key');

    expect(result).toBe(1);
  });

  it('should check key existence', async () => {
    mockRedis.exists.mockResolvedValue(1);

    const result = await service.exists('key');

    expect(result).toBe(true);
  });
});
