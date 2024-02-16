export class Username {
  constructor(readonly value: string) {
    if (!value || value.length < 2 || value.length > 50) {
      throw new Error('Username must be between 2 and 50 characters');
    }
  }
}

export class AvatarUrl {
  constructor(readonly value: string | null) {
    if (value && !value.startsWith('http://') && !value.startsWith('https://')) {
      throw new Error('Avatar URL must be a valid HTTP(S) URL');
    }
  }
}

export class Preferences {
  constructor(
    readonly theme: string,
    readonly language: string,
    readonly notificationsEnabled: boolean,
  ) {}

  static defaults(): Preferences {
    return new Preferences('light', 'en', true);
  }
}
