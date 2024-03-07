 
import { Test } from '@nestjs/testing';
import { IEventPublisher } from '@org/core';
import type {
  IProfileRepository,
  ISettingsRepository,
} from '../../domain/ports';
import {
  UpdateProfileCommandHandler,
  UpdateProfileResult,
} from './update-profile.handler';
import { UpdateProfileCommand } from '../commands/update-profile.command';
import {
  UpdateSettingsCommandHandler,
  UpdateSettingsResult,
} from './update-settings.handler';
import { UpdateSettingsCommand } from '../commands/update-settings.command';

const mockProfileRepo: Partial<IProfileRepository> = {
  findByUserId: jest.fn(),
  save: jest.fn(),
};

const mockSettingsRepo: Partial<ISettingsRepository> = {
  findByUserId: jest.fn(),
  save: jest.fn(),
};

const mockEventPublisher: Partial<IEventPublisher> = {
  publish: jest.fn(),
};

describe('UpdateProfileCommandHandler', () => {
  let handler: UpdateProfileCommandHandler;
  let profileRepo: IProfileRepository;
  let eventPublisher: IEventPublisher;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UpdateProfileCommandHandler,
        { provide: 'IProfileRepository', useValue: mockProfileRepo },
        { provide: IEventPublisher, useValue: mockEventPublisher },
      ],
    })
      .overrideProvider('IProfileRepository')
      .useValue(mockProfileRepo)
      .compile();

    handler = module.get(UpdateProfileCommandHandler);
    profileRepo = module.get('IProfileRepository');
    eventPublisher = module.get(IEventPublisher);
  });

  it('should update existing profile', async () => {
    const existingProfile = {
      id: 'profile-1',
      userId: 'user-1',
      bio: 'Old bio',
      website: '',
      location: '',
      avatar: null,
    };

    const updatedProfile = {
      ...existingProfile,
      bio: 'New bio',
      website: 'https://example.com',
      location: 'New York',
    };

    jest.spyOn(profileRepo, 'findByUserId').mockResolvedValue(existingProfile);
    jest.spyOn(profileRepo, 'save').mockResolvedValue(updatedProfile);

    const command = new UpdateProfileCommand(
      'user-1',
      'New bio',
      'https://example.com',
      'New York',
    );
    const result: UpdateProfileResult = await handler.execute(command);

    expect(result.bio).toBe('New bio');
    expect(result.website).toBe('https://example.com');
    expect(result.location).toBe('New York');
  });

  it('should create new profile if not exists', async () => {
    jest.spyOn(profileRepo, 'findByUserId').mockResolvedValue(null);
    jest
      .spyOn(profileRepo, 'save')
      .mockImplementation((p) => Promise.resolve(p as any));

    const command = new UpdateProfileCommand(
      'user-1',
      'New bio',
      'https://example.com',
    );
    const result: UpdateProfileResult = await handler.execute(command);

    expect(result.userId).toBe('user-1');
    expect(result.bio).toBe('New bio');
  });

  it('should publish ProfileUpdatedEvent', async () => {
    jest.spyOn(profileRepo, 'findByUserId').mockResolvedValue(null);
    jest
      .spyOn(profileRepo, 'save')
      .mockImplementation((p) => Promise.resolve(p as any));

    const command = new UpdateProfileCommand('user-1');
    await handler.execute(command);

    expect(eventPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: expect.any(String),
        userId: 'user-1',
      }),
    );
  });
});

describe('UpdateSettingsCommandHandler', () => {
  let handler: UpdateSettingsCommandHandler;
  let settingsRepo: ISettingsRepository;
  let eventPublisher: IEventPublisher;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UpdateSettingsCommandHandler,
        { provide: 'ISettingsRepository', useValue: mockSettingsRepo },
        { provide: IEventPublisher, useValue: mockEventPublisher },
      ],
    })
      .overrideProvider('ISettingsRepository')
      .useValue(mockSettingsRepo)
      .compile();

    handler = module.get(UpdateSettingsCommandHandler);
    settingsRepo = module.get('ISettingsRepository');
    eventPublisher = module.get(IEventPublisher);
  });

  it('should update existing settings', async () => {
    const existingSettings = {
      id: 'settings-1',
      userId: 'user-1',
      emailNotifications: true,
      twoFactorEnabled: false,
      language: 'en',
      timezone: 'UTC',
    };

    const updatedSettings = {
      ...existingSettings,
      twoFactorEnabled: true,
      language: 'ru',
      timezone: 'Europe/Moscow',
    };

    jest
      .spyOn(settingsRepo, 'findByUserId')
      .mockResolvedValue(existingSettings);
    jest.spyOn(settingsRepo, 'save').mockResolvedValue(updatedSettings);

    const command = new UpdateSettingsCommand(
      'user-1',
      undefined,
      true,
      'ru',
      'Europe/Moscow',
    );
    const result: UpdateSettingsResult = await handler.execute(command);

    expect(result.twoFactorEnabled).toBe(true);
    expect(result.language).toBe('ru');
    expect(result.timezone).toBe('Europe/Moscow');
  });

  it('should create new settings if not exists', async () => {
    jest.spyOn(settingsRepo, 'findByUserId').mockResolvedValue(null);
    jest
      .spyOn(settingsRepo, 'save')
      .mockImplementation((s) => Promise.resolve(s as any));

    const command = new UpdateSettingsCommand('user-1');
    const result: UpdateSettingsResult = await handler.execute(command);

    expect(result.userId).toBe('user-1');
    expect(result.emailNotifications).toBe(true);
    expect(result.language).toBe('en');
  });

  it('should publish SettingsUpdatedEvent', async () => {
    jest.spyOn(settingsRepo, 'findByUserId').mockResolvedValue(null);
    jest
      .spyOn(settingsRepo, 'save')
      .mockImplementation((s) => Promise.resolve(s as any));

    const command = new UpdateSettingsCommand('user-1');
    await handler.execute(command);

    expect(eventPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: expect.any(String),
        userId: 'user-1',
      }),
    );
  });
});
