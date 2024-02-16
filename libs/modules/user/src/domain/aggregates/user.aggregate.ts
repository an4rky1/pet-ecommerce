import { AggregateRoot } from '@nestjs/cqrs';
import { UserId, Email, Username, AvatarUrl, Preferences } from '../value-objects';
import { UserCreatedEvent, ProfileUpdatedEvent, SettingsUpdatedEvent, UserDeactivatedEvent } from '../events';

export class User extends AggregateRoot {
  private constructor(
    readonly id: UserId,
    private email: Email,
    private profile: Profile,
    private settings: Preferences,
    private isActive: boolean,
    readonly createdAt: Date,
    private updatedAt: Date,
  ) {
    super();
  }

  static create(userId: string, email: string): User {
    const now = new Date();
    const user = new User(
      new UserId(userId),
      new Email(email),
      Profile.create(''),
      Preferences.defaults(),
      true,
      now,
      now,
    );

    user.apply(new UserCreatedEvent(user.id.toString(), user.email.value));
    return user;
  }

  updateProfile(displayName: string, avatarUrl: string | null, bio: string): void {
    this.profile = new Profile(displayName, avatarUrl, bio);
    this.updatedAt = new Date();
    this.apply(new ProfileUpdatedEvent(this.id.toString(), displayName));
  }

  updateSettings(theme: string, language: string, notificationsEnabled: boolean): void {
    this.settings = new Preferences(theme, language, notificationsEnabled);
    this.updatedAt = new Date();
    this.apply(new SettingsUpdatedEvent(this.id.toString()));
  }

  deactivate(): void {
    this.isActive = false;
    this.updatedAt = new Date();
    this.apply(new UserDeactivatedEvent(this.id.toString()));
  }

  getId(): string {
    return this.id.toString();
  }

  getEmail(): string {
    return this.email.value;
  }

  getProfile(): Profile {
    return this.profile;
  }

  getSettings(): Preferences {
    return this.settings;
  }

  getIsActive(): boolean {
    return this.isActive;
  }
}

export class Profile {
  constructor(
    readonly displayName: string,
    readonly avatarUrl: string | null,
    readonly bio: string,
  ) {}

  static create(displayName: string, avatarUrl?: string | null, bio?: string): Profile {
    return new Profile(displayName, avatarUrl ?? null, bio ?? '');
  }

  withDisplayName(displayName: string): Profile {
    return new Profile(displayName, this.avatarUrl, this.bio);
  }

  withAvatarUrl(avatarUrl: string | null): Profile {
    return new Profile(this.displayName, avatarUrl, this.bio);
  }

  withBio(bio: string): Profile {
    return new Profile(this.displayName, this.avatarUrl, bio);
  }
}
