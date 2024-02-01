export const IEventPublisher = Symbol('IEventPublisher');

export interface IEventPublisher {
  publish(event: any): Promise<void>;
}
