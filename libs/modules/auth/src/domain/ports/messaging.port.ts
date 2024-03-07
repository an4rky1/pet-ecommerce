export interface IMessagingService {
  publish(topic: string, message: unknown): Promise<void>;
}
