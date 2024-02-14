import { UserAccount } from '../aggregates/user-account.aggregate';

describe('UserAccount', () => {
  describe('register', () => {
    it('should create active user account with events', () => {
      const userAccount = UserAccount.register('test@example.com', 'hashed_pwd_123');

      expect(userAccount.getEmail()).toBe('test@example.com');
      expect(userAccount.getStatus()).toBe('active');
      expect(userAccount.getId()).toBeDefined();

      const events = userAccount.uncommitAll();
      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('user.registered');
    });

    it('should throw on invalid email', () => {
      expect(() => UserAccount.register('invalid-email', 'hashed_pwd')).toThrow();
    });

    it('should throw on short password hash', () => {
      expect(() => UserAccount.register('test@example.com', 'short')).toThrow();
    });
  });

  describe('registerViaOAuth', () => {
    it('should create user account without credentials', () => {
      const userAccount = UserAccount.registerViaOAuth('google', 'google_sub_123', 'test@example.com');

      expect(userAccount.getEmail()).toBe('test@example.com');
      expect(userAccount.getStatus()).toBe('active');

      const events = userAccount.uncommitAll();
      expect(events).toHaveLength(1);
    });
  });

  describe('login', () => {
    it('should create session on successful login', () => {
      const userAccount = UserAccount.register('test@example.com', 'hashed_pwd_123');

      userAccount.login(
        'hashed_pwd_123',
        { value: 'token_abc' } as any,
        'refresh_hash',
        { userAgent: 'Chrome', deviceName: 'MacBook', os: 'macOS', browser: 'Chrome' } as any,
        { ip: '127.0.0.1' } as any,
        7 * 24 * 60 * 60 * 1000,
      );

      const sessions = userAccount.getActiveSessions();
      expect(sessions).toHaveLength(1);
      expect(sessions[0].isValid()).toBe(true);
    });

    it('should throw if account is deactivated', () => {
      const userAccount = UserAccount.register('test@example.com', 'hashed_pwd_123');
      userAccount.deactivate();

      expect(() => userAccount.login('hashed_pwd_123', {} as any, 'refresh', {} as any, {} as any, 1000)).toThrow();
    });
  });

  describe('deactivate', () => {
    it('should deactivate and revoke all sessions', () => {
      const userAccount = UserAccount.register('test@example.com', 'hashed_pwd_123');
      userAccount.login('hashed_pwd_123', { value: 'token_abc' } as any, 'refresh', {} as any, {} as any, 1000);

      userAccount.deactivate();

      expect(userAccount.getStatus()).toBe('deactivated');
      expect(userAccount.getActiveSessions()).toHaveLength(0);

      const events = userAccount.uncommitAll();
      expect(events.length).toBeGreaterThanOrEqual(2);
    });
  });
});
