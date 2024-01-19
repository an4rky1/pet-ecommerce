export class Username {
  constructor(readonly value: string) {
    if (value.length < 2 || value.length > 100) {
      throw new Error('Username must be between 2 and 100 characters');
    }
  }
}

export class AvatarUrl {
  constructor(readonly value: string | null) {
    if (value && !/^https?:\/\/.+/.test(value)) {
      throw new Error(`Invalid avatar URL: ${value}`);
    }
  }
}

export class Preferences {
  constructor(
    readonly language: string,
    readonly timezone: string,
  ) {}
}
