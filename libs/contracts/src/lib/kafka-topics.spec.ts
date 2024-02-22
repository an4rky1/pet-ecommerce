import { Test, TestingModule } from '@nestjs/testing';
import { KAFKA_TOPICS } from '@org/contracts';

describe('Kafka Topic Mapping Integration', () => {
  it('should map user.registered to auth.user.registered topic', () => {
    expect(KAFKA_TOPICS.AUTH_USER_REGISTERED).toBe('auth.user.registered');
  });

  it('should map user.deactivated to auth.user.deactivated topic', () => {
    expect(KAFKA_TOPICS.AUTH_USER_DEACTIVATED).toBe('auth.user.deactivated');
  });

  it('should map user.password_changed to auth.password.changed topic', () => {
    expect(KAFKA_TOPICS.AUTH_PASSWORD_CHANGED).toBe('auth.password.changed');
  });

  it('should map user.logged_in to auth.user.logged_in topic', () => {
    expect(KAFKA_TOPICS.AUTH_USER_LOGGED_IN).toBe('auth.user.logged_in');
  });

  it('should map user.profile_updated to user.profile.updated topic', () => {
    expect(KAFKA_TOPICS.USER_PROFILE_UPDATED).toBe('user.profile.updated');
  });

  it('should map user.settings_updated to user.settings.updated topic', () => {
    expect(KAFKA_TOPICS.USER_SETTINGS_UPDATED).toBe('user.settings.updated');
  });
});
