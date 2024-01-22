import axios from 'axios';

describe('GET /api', () => {
  it('should return gateway info', async () => {
    const res = await axios.get('/api');

    expect(res.status).toBe(200);
    expect(res.data.name).toBe('api-gateway');
    expect(res.data.endpoints).toHaveProperty('rest');
    expect(res.data.endpoints).toHaveProperty('graphql');
    expect(res.data.endpoints).toHaveProperty('health');
  });

  it('should return version', async () => {
    const res = await axios.get('/api/version');

    expect(res.status).toBe(200);
    expect(res.data.version).toBe('1.0.0');
    expect(res.data.service).toBe('api-gateway');
  });
});

describe('GET /health', () => {
  it('should return health status', async () => {
    const res = await axios.get('/health');

    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty('status');
  });
});

describe('POST /api/auth/login', () => {
  it('should return 400 on invalid email', async () => {
    try {
      await axios.post('/api/auth/login', {
        email: 'invalid',
        password: 'short',
      });
    } catch (error: unknown) {
      const err = error as { response?: { status: number } };
      expect(err.response?.status).toBe(400);
    }
  });

  it('should return 400 on short password', async () => {
    try {
      await axios.post('/api/auth/login', {
        email: 'test@example.com',
        password: '123',
      });
    } catch (error: unknown) {
      const err = error as { response?: { status: number } };
      expect(err.response?.status).toBe(400);
    }
  });
});

describe('GET /api/users', () => {
  it('should return empty users list', async () => {
    const res = await axios.get('/api/users');

    expect(res.status).toBe(200);
    expect(res.data).toHaveProperty('users');
    expect(res.data).toHaveProperty('total');
    expect(Array.isArray(res.data.users)).toBe(true);
  });
});

describe('X-Correlation-Id header', () => {
  it('should include correlation ID in response', async () => {
    const res = await axios.get('/api/version');

    expect(res.headers['x-correlation-id']).toBeDefined();
    expect(typeof res.headers['x-correlation-id']).toBe('string');
  });

  it('should propagate client correlation ID', async () => {
    const correlationId = 'test-correlation-123';
    const res = await axios.get('/api/version', {
      headers: { 'X-Correlation-Id': correlationId },
    });

    expect(res.headers['x-correlation-id']).toBe(correlationId);
  });
});
