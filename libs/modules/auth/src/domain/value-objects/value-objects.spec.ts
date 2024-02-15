import { Email, PasswordHash, UserStatus } from '../value-objects';

describe('Email', () => {
  it('should create valid email', () => {
    const email = new Email('test@example.com');
    expect(email.value).toBe('test@example.com');
  });

  it('should throw on invalid email', () => {
    expect(() => new Email('invalid')).toThrow();
    expect(() => new Email('')).toThrow();
  });

  it('should compare case-insensitive', () => {
    const email1 = new Email('Test@Example.com');
    const email2 = new Email('test@example.com');
    expect(email1.equals(email2)).toBe(true);
  });
});

describe('PasswordHash', () => {
  it('should create with valid hash', () => {
    const hash = new PasswordHash('$2b$10$abcdefghijklmnopqrstuu');
    expect(hash.value).toBeDefined();
  });

  it('should throw on short hash', () => {
    expect(() => new PasswordHash('short')).toThrow();
  });
});

describe('UserStatus', () => {
  it('should create active status', () => {
    const status = UserStatus.active();
    expect(status.isActive()).toBe(true);
    expect(status.value).toBe('active');
  });

  it('should create pending status', () => {
    const status = UserStatus.pending();
    expect(status.isPending()).toBe(true);
  });

  it('should create locked status', () => {
    const status = UserStatus.locked();
    expect(status.isLocked()).toBe(true);
  });

  it('should create deactivated status', () => {
    const status = UserStatus.deactivated();
    expect(status.isDeactivated()).toBe(true);
  });
});
