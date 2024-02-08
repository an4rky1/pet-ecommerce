export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  channel: NotificationChannel;
  status: NotificationStatus;
  subject: string;
  body: string;
  recipient: string;
  sentAt: Date | null;
  createdAt: Date;
}

export type NotificationType =
  | 'WELCOME_EMAIL'
  | 'LOGIN_ALERT'
  | 'PASSWORD_RESET'
  | 'ACCOUNT_CLOSURE'
  | 'VERIFICATION_CODE';

export type NotificationChannel = 'EMAIL' | 'SMS' | 'PUSH';

export type NotificationStatus = 'PENDING' | 'SENT' | 'FAILED' | 'SKIPPED';
