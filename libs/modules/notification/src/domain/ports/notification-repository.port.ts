export const INotificationRepository = Symbol('INotificationRepository');

export interface Notification {
  id: string;
  userId: string;
  type: 'WELCOME_EMAIL' | 'LOGIN_ALERT' | 'PASSWORD_RESET' | 'SMS_VERIFICATION';
  channel: 'EMAIL' | 'SMS';
  status: 'PENDING' | 'SENT' | 'FAILED';
  subject?: string;
  body: string;
  recipient: string;
  sentAt?: Date;
  createdAt: Date;
}

export interface INotificationRepository {
  save(notification: Notification): Promise<Notification>;
  findById(id: string): Promise<Notification | null>;
  findByUserId(userId: string): Promise<Notification[]>;
}
