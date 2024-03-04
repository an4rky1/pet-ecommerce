import { Controller, Get, Put, Patch, Body, Param } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  UpdateProfileCommand,
  UpdateSettingsCommand,
  DeactivateUserCommand,
} from '../../application/commands';
import { GetUserByIdQuery } from '../../application/queries';

@Controller('users')
export class UserRestController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':id')
  async getUser(@Param('id') id: string) {
    const query = new GetUserByIdQuery(id);
    return this.queryBus.execute(query);
  }

  @Patch(':id/profile')
  async updateProfile(
    @Param('id') id: string,
    @Body() body: { displayName: string; avatarUrl: string; bio: string },
  ) {
    const command = new UpdateProfileCommand(
      id,
      body.displayName,
      body.avatarUrl,
      body.bio,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @Patch(':id/settings')
  async updateSettings(
    @Param('id') id: string,
    @Body()
    body: { theme: string; language: string; notificationsEnabled: boolean },
  ) {
    const command = new UpdateSettingsCommand(
      id,
      body.theme,
      body.language,
      body.notificationsEnabled,
    );
    await this.commandBus.execute(command);
    return { success: true };
  }

  @Patch(':id/deactivate')
  async deactivateUser(@Param('id') id: string) {
    const command = new DeactivateUserCommand(id);
    await this.commandBus.execute(command);
    return { success: true };
  }
}
