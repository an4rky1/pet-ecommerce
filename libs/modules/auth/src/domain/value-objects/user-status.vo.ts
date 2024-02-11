export type UserStatusType = 'active' | 'locked' | 'pending' | 'deactivated';

export class UserStatus {
  constructor(readonly value: UserStatusType) {}

  isActive(): boolean {
    return this.value === 'active';
  }

  isLocked(): boolean {
    return this.value === 'locked';
  }

  isPending(): boolean {
    return this.value === 'pending';
  }

  isDeactivated(): boolean {
    return this.value === 'deactivated';
  }

  static active(): UserStatus {
    return new UserStatus('active');
  }

  static pending(): UserStatus {
    return new UserStatus('pending');
  }

  static locked(): UserStatus {
    return new UserStatus('locked');
  }

  static deactivated(): UserStatus {
    return new UserStatus('deactivated');
  }
}
