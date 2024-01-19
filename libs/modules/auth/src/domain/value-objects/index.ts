export class Email {
  constructor(readonly value: string) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      throw new Error(`Invalid email: ${value}`);
    }
  }
}

export class PasswordHash {
  constructor(readonly value: string) {}
}

export class TokenValue {
  constructor(readonly accessToken: string, readonly refreshToken: string) {}
}
