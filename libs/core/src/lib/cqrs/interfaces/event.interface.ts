export interface IDomainEvent {
  readonly timestamp: Date;
}

export interface IEventHandler<TEvent extends IDomainEvent> {
  handle(event: TEvent): Promise<void>;
}
