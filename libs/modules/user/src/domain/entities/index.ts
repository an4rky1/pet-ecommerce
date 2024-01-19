export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Profile {
  id: string;
  userId: string;
  bio: string;
  website: string;
  location: string;
  avatar: string | null;
}

export interface UserSettings {
  id: string;
  userId: string;
  emailNotifications: boolean;
  twoFactorEnabled: boolean;
  language: string;
  timezone: string;
}
