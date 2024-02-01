// ==========================================
// Auth Domain Events
// ==========================================

export const AUTH_EVENT_TYPES = {
  USER_LOGGED_IN: 'auth.user_logged_in',
  USER_LOGGED_OUT: 'auth.user_logged_out',
  USER_REGISTERED: 'auth.user_registered',
  TOKEN_REFRESHED: 'auth.token_refreshed',
  TOKEN_VALIDATED: 'auth.token_validated',
  LOGIN_FAILED: 'auth.login_failed',
} as const;

export type AuthEventType = typeof AUTH_EVENT_TYPES[keyof typeof AUTH_EVENT_TYPES];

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

// ==========================================
// User Domain Events
// ==========================================

export const USER_EVENT_TYPES = {
  USER_CREATED: 'user.user_created',
  USER_UPDATED: 'user.user_updated',
  USER_DELETED: 'user.user_deleted',
  PROFILE_UPDATED: 'user.profile_updated',
  SETTINGS_UPDATED: 'user.settings_updated',
} as const;

export type UserEventType = typeof USER_EVENT_TYPES[keyof typeof USER_EVENT_TYPES];

export interface UserCreatedDomainEvent {
  type: typeof USER_EVENT_TYPES.USER_CREATED;
  aggregateId: string;
  userId: string;
  email: string;
  name: string;
  occurredAt: string;
}

export interface UserUpdatedDomainEvent {
  type: typeof USER_EVENT_TYPES.USER_UPDATED;
  aggregateId: string;
  userId: string;
  changes: {
    name?: string;
    email?: string;
    avatar?: string | null;
  };
  occurredAt: string;
}

export interface UserDeletedDomainEvent {
  type: typeof USER_EVENT_TYPES.USER_DELETED;
  aggregateId: string;
  userId: string;
  occurredAt: string;
}

export interface ProfileUpdatedEvent {
  type: typeof USER_EVENT_TYPES.PROFILE_UPDATED;
  aggregateId: string;
  userId: string;
  changes: {
    bio?: string;
    website?: string;
    location?: string;
    avatar?: string | null;
  };
  occurredAt: string;
}

export interface SettingsUpdatedEvent {
  type: typeof USER_EVENT_TYPES.SETTINGS_UPDATED;
  aggregateId: string;
  userId: string;
  changes: {
    emailNotifications?: boolean;
    twoFactorEnabled?: boolean;
    language?: string;
    timezone?: string;
  };
  occurredAt: string;
}

// ==========================================
// Union type of all domain events
// ==========================================

export type DomainEvent =
  | UserLoggedInEvent
  | UserLoggedOutEvent
  | UserRegisteredEvent
  | TokenRefreshedEvent
  | TokenValidatedEvent
  | LoginFailedEvent
  | UserCreatedDomainEvent
  | UserUpdatedDomainEvent
  | UserDeletedDomainEvent
  | ProfileUpdatedEvent
  | SettingsUpdatedEvent;

export type DomainEventType = DomainEvent['type'];
