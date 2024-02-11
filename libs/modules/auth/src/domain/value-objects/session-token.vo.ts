import { randomUUID } from 'crypto';

export class SessionId {
  readonly value: string;

  constructor(value?: string) {
    this.value = value ?? randomUUID();
  }

  equals(other: SessionId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}

export class SessionToken {
  constructor(readonly value: string) {
    if (!value || value.length < 10) {
      throw new Error('Session token must be at least 10 characters');
    }
  }
}

export class RefreshTokenHash {
  constructor(readonly value: string) {
    if (!value || value.length < 10) {
      throw new Error('Refresh token hash must be at least 10 characters');
    }
  }
}
