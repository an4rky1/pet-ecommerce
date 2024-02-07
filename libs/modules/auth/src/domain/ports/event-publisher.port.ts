export const IEventPublisher = Symbol('IEventPublisher');

export interface IEventPublisher {
  publish(event: Record<string, unknown>): Promise<void>;
}
