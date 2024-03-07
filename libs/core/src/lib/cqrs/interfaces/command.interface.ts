export interface ICommand {
  readonly _type?: string;
  readonly [key: string]: unknown;
}

export interface ICommandHandler<TCommand extends object, TResult = unknown> {
  execute(command: TCommand): Promise<TResult>;
}
