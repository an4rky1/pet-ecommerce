import { ConfigService } from './config.service';

describe('ConfigService', () => {
  const testConfig = {
    NODE_ENV: 'development',
    PORT: 3000,
    DATABASE_URL: 'postgresql://localhost:5432/test',
  };

  let service: ConfigService;

  beforeEach(() => {
    service = new ConfigService(testConfig);
  });

  it('should return value for existing key', () => {
    expect(service.get('NODE_ENV')).toBe('development');
    expect(service.get<number>('PORT')).toBe(3000);
  });

  it('should return undefined for missing key', () => {
    expect(service.get('MISSING_KEY')).toBeUndefined();
  });

  it('should return value with getOrThrow for existing key', () => {
    expect(service.getOrThrow('DATABASE_URL')).toBe('postgresql://localhost:5432/test');
  });

  it('should throw for missing key with getOrThrow', () => {
    expect(() => service.getOrThrow('NONEXISTENT')).toThrow(
      'Config key "NONEXISTENT" is not defined',
    );
  });

  it('should support typed access', () => {
    expect(service.get<number>('PORT')).toBe(3000);
    expect(typeof service.get<number>('PORT')).toBe('number');
  });
});
