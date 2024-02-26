import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { UpdateSettingsCommand } from '../commands/update-settings.command';
import { IUserRepository, IDomainEventPublisher } from '../../domain/ports';

@CommandHandler(UpdateSettingsCommand)
export class UpdateSettingsHandler implements ICommandHandler<UpdateSettingsCommand> {
  constructor(
    @Inject(IUserRepository) private readonly userRepo: IUserRepository,
    @Inject(IDomainEventPublisher) private readonly eventPublisher: IDomainEventPublisher,
  ) {}

  async execute({ userId, theme, language, notificationsEnabled }: UpdateSettingsCommand) {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.updateSettings(theme, language, notificationsEnabled);
    await this.userRepo.save(user);

    const events = user.getUncommittedEvents();
    await this.eventPublisher.publishMany(events as any);
    user.uncommit();
  }
}
