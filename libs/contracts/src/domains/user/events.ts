export const USER_EVENT_TYPES = {
  USER_CREATED: 'user.created',
  USER_UPDATED: 'user.updated',
  USER_DELETED: 'user.deleted',
  PROFILE_UPDATED: 'user.profile_updated',
  SETTINGS_UPDATED: 'user.settings_updated',
} as const;

export type UserEventType =
  (typeof USER_EVENT_TYPES)[keyof typeof USER_EVENT_TYPES];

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
