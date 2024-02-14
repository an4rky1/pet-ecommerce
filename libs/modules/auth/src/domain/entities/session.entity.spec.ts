import { Session, SessionId, SessionToken, RefreshTokenHash, DeviceInfo, IpInfo } from '../../entities';

describe('Session', () => {
  const createTestSession = (ttlMs: number = 7 * 24 * 60 * 60 * 1000): Session => {
    return Session.create(
      new SessionToken('token_1234567890'),
      new RefreshTokenHash('refresh_hash_1234567890'),
      new DeviceInfo('Chrome', 'MacBook Pro', 'macOS', 'Chrome'),
      new IpInfo('127.0.0.1', 'US', 'New York'),
      ttlMs,
    );
  };

  it('should create valid session', () => {
    const session = createTestSession();

    expect(session.isValid()).toBe(true);
    expect(session.isExpired()).toBe(false);
    expect(session.isRevoked).toBe(false);
  });

  it('should expire after TTL', () => {
    const session = createTestSession(-1000);

    expect(session.isExpired()).toBe(true);
    expect(session.isValid()).toBe(false);
  });

  it('should revoke and emit event', () => {
    const session = createTestSession();
    const event = session.revoke('user_logout');

    expect(session.isRevoked).toBe(true);
    expect(session.isValid()).toBe(false);
    expect(event.type).toBe('session.revoked');
    expect(event.reason).toBe('user_logout');
  });

  it('should record activity', () => {
    const session = createTestSession();
    const before = session.lastActivityAt;

    session.recordActivity();

    expect(session.lastActivityAt).toBeGreaterThan(before);
  });
});
