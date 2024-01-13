import { HttpService } from './http.service';

jest.mock('axios', () => ({
  create: jest.fn(() => ({
    get: jest.fn().mockResolvedValue({ data: { success: true } }),
    post: jest.fn().mockResolvedValue({ data: { created: true } }),
    put: jest.fn().mockResolvedValue({ data: { updated: true } }),
    delete: jest.fn().mockResolvedValue({ data: { deleted: true } }),
    patch: jest.fn().mockResolvedValue({ data: { patched: true } }),
  })),
}));

describe('HttpService', () => {
  let service: HttpService;

  beforeEach(() => {
    service = new HttpService({ timeout: 3000, baseURL: 'http://localhost:3000' });
  });

  it('should create axios client with options', () => {
    const client = service.getClient();
    expect(client.defaults.timeout).toBe(3000);
    expect(client.defaults.baseURL).toBe('http://localhost:3000');
  });

  it('should call get', async () => {
    const result = await service.get<{ success: boolean }>('/test');
    expect(result).toEqual({ success: true });
  });

  it('should call post', async () => {
    const result = await service.post('/test', { name: 'test' });
    expect(result).toEqual({ created: true });
  });

  it('should call delete', async () => {
    const result = await service.delete('/test/1');
    expect(result).toEqual({ deleted: true });
  });
});
