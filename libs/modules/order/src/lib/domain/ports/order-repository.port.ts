import type { Order } from '../aggregates/order.aggregate';

export const IOrderRepository = Symbol('IOrderRepository');

export interface IOrderRepository {
  findById(id: string): Promise<Order | null>;
  save(order: Order): Promise<void>;
  update(order: Order): Promise<void>;
}