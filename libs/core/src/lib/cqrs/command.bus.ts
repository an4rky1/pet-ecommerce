import { Injectable } from '@nestjs/common';
import type { ICommand, ICommandHandler } from './interfaces/command.interface';

@Injectable()
export class CommandBus {
  private handlers = new Map<string, ICommandHandler<any, any>>();

  register<TCommand extends ICommand>(
    commandClass: string,
    handler: ICommandHandler<TCommand>,
  ) {
    this.handlers.set(commandClass, handler);
  }

  async execute<TCommand extends ICommand, TResult = any>(
    command: TCommand,
  ): Promise<TResult> {
    const handler = this.handlers.get(command.constructor.name);
    if (!handler) {
      throw new Error(
        `No handler registered for command: ${command.constructor.name}`,
      );
    }
    return handler.execute(command);
  }
}
