import { User, Profile } from '../aggregates';

describe('User', () => {
  it('should create user and emit event', () => {
    const user = User.create('user-123', 'test@example.com');

    expect(user.getId()).toBe('user-123');
    expect(user.getEmail()).toBe('test@example.com');
    expect(user.getIsActive()).toBe(true);

    const events = user.uncommitAll();
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('user.created');
  });

  it('should update profile and emit event', () => {
    const user = User.create('user-123', 'test@example.com');
    user.updateProfile('John Doe', 'https://example.com/avatar.jpg', 'Bio text');

    const profile = user.getProfile();
    expect(profile.displayName).toBe('John Doe');
    expect(profile.avatarUrl).toBe('https://example.com/avatar.jpg');

    const events = user.uncommitAll();
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('user.profile_updated');
  });

  it('should update settings and emit event', () => {
    const user = User.create('user-123', 'test@example.com');
    user.updateSettings('dark', 'ru', false);

    const events = user.uncommitAll();
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('user.settings_updated');
  });

  it('should deactivate and emit event', () => {
    const user = User.create('user-123', 'test@example.com');
    user.deactivate();

    expect(user.getIsActive()).toBe(false);

    const events = user.uncommitAll();
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('user.deactivated');
  });
});
