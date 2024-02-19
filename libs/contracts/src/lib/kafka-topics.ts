export const KAFKA_TOPICS = {
  AUTH_USER_LOGGED_IN: 'auth.user.logged_in',
  AUTH_USER_LOGGED_OUT: 'auth.user.logged_out',
  AUTH_USER_REGISTERED: 'auth.user.registered',
  AUTH_TOKEN_REFRESHED: 'auth.token.refreshed',
  AUTH_TOKEN_VALIDATED: 'auth.token.validated',
  AUTH_LOGIN_FAILED: 'auth.login.failed',
  AUTH_PASSWORD_CHANGED: 'auth.password.changed',
  AUTH_USER_DEACTIVATED: 'auth.user.deactivated',
  USER_CREATED: 'user.created',
  USER_UPDATED: 'user.updated',
  USER_DELETED: 'user.deleted',
  USER_PROFILE_UPDATED: 'user.profile.updated',
  USER_SETTINGS_UPDATED: 'user.settings.updated',
  USER_DEACTIVATED: 'user.deactivated',
} as const;

export type KafkaTopic = (typeof KAFKA_TOPICS)[keyof typeof KAFKA_TOPICS];

export const EVENT_TO_TOPIC: Record<string, KafkaTopic> = {
  'user.logged_in': KAFKA_TOPICS.AUTH_USER_LOGGED_IN,
  'user.logged_out': KAFKA_TOPICS.AUTH_USER_LOGGED_OUT,
  'user.registered': KAFKA_TOPICS.AUTH_USER_REGISTERED,
  'user.deactivated': KAFKA_TOPICS.AUTH_USER_DEACTIVATED,
  'user.password_changed': KAFKA_TOPICS.AUTH_PASSWORD_CHANGED,
  'session.revoked': KAFKA_TOPICS.AUTH_USER_LOGGED_OUT,
  'token.refreshed': KAFKA_TOPICS.AUTH_TOKEN_REFRESHED,
  'token.validated': KAFKA_TOPICS.AUTH_TOKEN_VALIDATED,
  'login.failed': KAFKA_TOPICS.AUTH_LOGIN_FAILED,
  'user.created': KAFKA_TOPICS.USER_CREATED,
  'user.updated': KAFKA_TOPICS.USER_UPDATED,
  'user.deleted': KAFKA_TOPICS.USER_DELETED,
  'user.profile_updated': KAFKA_TOPICS.USER_PROFILE_UPDATED,
  'user.settings_updated': KAFKA_TOPICS.USER_SETTINGS_UPDATED,
};

export const KAFKA_CONSUMER_GROUPS = {
  AUTH_EVENTS: 'auth-events-consumer',
  USER_EVENTS: 'user-events-consumer',
  NOTIFICATIONS: 'notifications-consumer',
  AUDIT_LOGS: 'audit-logs-consumer',
} as const;
