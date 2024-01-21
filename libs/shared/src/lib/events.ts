export const AUTH_EVENTS = {
  LOGIN: 'auth.login',
  LOGOUT: 'auth.logout',
  REGISTER: 'auth.register',
  TOKEN_REFRESHED: 'auth.token_refreshed',
} as const;

export const USER_EVENTS = {
  CREATED: 'user.created',
  UPDATED: 'user.updated',
  DELETED: 'user.deleted',
  PROFILE_UPDATED: 'user.profile_updated',
  SETTINGS_UPDATED: 'user.settings_updated',
} as const;

export type AuthEventKey = typeof AUTH_EVENTS[keyof typeof AUTH_EVENTS];
export type UserEventKey = typeof USER_EVENTS[keyof typeof USER_EVENTS];

export interface AuthLoginEvent {
  userId: string;
  email: string;
  timestamp: string;
  ip: string;
}

export interface AuthRegisterEvent {
  userId: string;
  email: string;
  name: string;
  timestamp: string;
}

export interface UserCreatedEvent {
  userId: string;
  email: string;
  name: string;
  timestamp: string;
}

export interface UserUpdatedEvent {
  userId: string;
  changes: Record<string, unknown>;
  timestamp: string;
}

export interface UserDeletedEvent {
  userId: string;
  timestamp: string;
}
