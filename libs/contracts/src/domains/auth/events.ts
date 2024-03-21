export const AUTH_EVENT_TYPES = {
  USER_LOGGED_IN: 'user.logged_in',
  USER_LOGGED_OUT: 'user.logged_out',
  USER_REGISTERED: 'user.registered',
  TOKEN_REFRESHED: 'token.refreshed',
  TOKEN_VALIDATED: 'token.validated',
  LOGIN_FAILED: 'login.failed',
} as const;

export type AuthEventType =
  (typeof AUTH_EVENT_TYPES)[keyof typeof AUTH_EVENT_TYPES];

export interface UserLoggedInEvent {
  type: typeof AUTH_EVENT_TYPES.USER_LOGGED_IN;
  aggregateId: string;
  userId: string;
  email: string;
  ip?: string;
  userAgent?: string;
  occurredAt: string;
}

export interface UserLoggedOutEvent {
  type: typeof AUTH_EVENT_TYPES.USER_LOGGED_OUT;
  aggregateId: string;
  userId: string;
  occurredAt: string;
}

export interface UserRegisteredEvent {
  type: typeof AUTH_EVENT_TYPES.USER_REGISTERED;
  aggregateId: string;
  userId: string;
  email: string;
  name: string;
  occurredAt: string;
}

export interface TokenRefreshedEvent {
  type: typeof AUTH_EVENT_TYPES.TOKEN_REFRESHED;
  aggregateId: string;
  userId: string;
  ip?: string;
  userAgent?: string;
  occurredAt: string;
}

export interface TokenValidatedEvent {
  type: typeof AUTH_EVENT_TYPES.TOKEN_VALIDATED;
  aggregateId: string;
  userId: string;
  isValid: boolean;
  occurredAt: string;
}

export interface LoginFailedEvent {
  type: typeof AUTH_EVENT_TYPES.LOGIN_FAILED;
  aggregateId: string;
  email: string;
  reason: 'USER_NOT_FOUND' | 'INVALID_PASSWORD';
  ip?: string;
  occurredAt: string;
}
