import { Test } from '@nestjs/testing';
import type { IEmailProvider, INotificationRepository } from '../../domain/ports';
import { IEventPublisher } from '@org/core';
import { SendWelcomeEmailCommandHandler, SendNotificationResult } from './send-welcome-email.handler';
import { SendWelcomeEmailCommand } from '../commands/send-welcome-email.command';

const mockEmailProvider: Partial<IEmailProvider> = {
  send: jest.fn().mockResolvedValue({ success: true, messageId: 'msg-1' }),
};

const mockNotificationRepo: Partial<INotificationRepository> = {
  save: jest.fn().mockImplementation((n) => Promise.resolve(n)),
};

const mockEventPublisher: Partial<IEventPublisher> = {
  publish: jest.fn(),
};

const EMAIL_PROVIDER_TOKEN = 'IEmailProvider';
const NOTIFICATION_REPO_TOKEN = 'INotificationRepository';

describe('SendWelcomeEmailCommandHandler', () => {
  let handler: SendWelcomeEmailCommandHandler;
  let emailProvider: IEmailProvider;
  let notificationRepo: INotificationRepository;
  let eventPublisher: IEventPublisher;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        SendWelcomeEmailCommandHandler,
        { provide: EMAIL_PROVIDER_TOKEN, useValue: mockEmailProvider },
        { provide: NOTIFICATION_REPO_TOKEN, useValue: mockNotificationRepo },
        { provide: IEventPublisher, useValue: mockEventPublisher },
      ],
    })
      .overrideProvider(EMAIL_PROVIDER_TOKEN)
      .useValue(mockEmailProvider)
      .overrideProvider(NOTIFICATION_REPO_TOKEN)
      .useValue(mockNotificationRepo)
      .compile();

    handler = module.get(SendWelcomeEmailCommandHandler);
    emailProvider = module.get(EMAIL_PROVIDER_TOKEN);
    notificationRepo = module.get(NOTIFICATION_REPO_TOKEN);
    eventPublisher = module.get(IEventPublisher);
  });

  it('should send welcome email and return success', async () => {
    const command = new SendWelcomeEmailCommand('user-1', 'test@example.com', 'John');
    const result: SendNotificationResult = await handler.execute(command);

    expect(result.success).toBe(true);
    expect(result.notificationId).toBeDefined();
    expect(emailProvider.send).toHaveBeenCalledWith(
      'test@example.com',
      'Welcome to our platform!',
      expect.any(String),
    );
  });

  it('should save notification with PENDING status before sending', async () => {
    const command = new SendWelcomeEmailCommand('user-1', 'test@example.com', 'John');
    await handler.execute(command);

    expect(notificationRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        type: 'WELCOME_EMAIL',
        channel: 'EMAIL',
        status: 'PENDING',
        recipient: 'test@example.com',
      })
    );
  });

  it('should update notification status to SENT on success', async () => {
    const command = new SendWelcomeEmailCommand('user-1', 'test@example.com', 'John');
    await handler.execute(command);

    expect(notificationRepo.save).toHaveBeenCalledTimes(2);
    const secondCall = (notificationRepo.save as jest.Mock).mock.calls[1][0];
    expect(secondCall.status).toBe('SENT');
    expect(secondCall.sentAt).toBeDefined();
  });

  it('should publish notification.sent event on success', async () => {
    const command = new SendWelcomeEmailCommand('user-1', 'test@example.com', 'John');
    await handler.execute(command);

    expect(eventPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'notification.sent',
        userId: 'user-1',
        channel: 'EMAIL',
      })
    );
  });

  it('should update status to FAILED and publish notification.failed on error', async () => {
    jest.spyOn(emailProvider, 'send').mockRejectedValue(new Error('Email service down'));

    const command = new SendWelcomeEmailCommand('user-1', 'test@example.com', 'John');
    const result: SendNotificationResult = await handler.execute(command);

    expect(result.success).toBe(false);
    expect(eventPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'notification.failed',
        error: 'Email service down',
      })
    );
  });
});
