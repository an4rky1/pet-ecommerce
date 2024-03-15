import type { Payment } from '../aggregates/payment.aggregate';

export const IPaymentRepository = Symbol('IPaymentRepository');

export interface IPaymentRepository {
  findById(id: string): Promise<Payment | null>;
  save(payment: Payment): Promise<void>;
  update(payment: Payment): Promise<void>;
}