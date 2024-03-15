import { AggregateRoot } from '@nestjs/cqrs';
import { PaymentId } from './value-objects/payment-id.vo';
import { OrderId } from '@org/order';
import { PaymentStatus } from './payment-status.enum';
import { PaymentSucceededEvent, PaymentFailedEvent } from './events';

export class Payment extends AggregateRoot {
  private constructor(
    readonly id: PaymentId,
    private orderId: OrderId,
    private userId: string,
    private amount: number,
    private status: PaymentStatus,
    private provider: string,
    private providerPaymentId: string | null,
    readonly createdAt: Date,
    private updatedAt: Date,
  ) {
    super();
  }

  static create(orderId: string, userId: string, amount: number, provider: string): Payment {
    const now = new Date();
    const payment = new Payment(
      new PaymentId(),
      new OrderId(orderId),
      userId,
      amount,
      PaymentStatus.PENDING,
      provider,
      null,
      now,
      now,
    );

    return payment;
  }

  confirm(providerPaymentId: string): void {
    this.status = PaymentStatus.SUCCESS;
    this.providerPaymentId = providerPaymentId;
    this.updatedAt = new Date();
    this.apply(new PaymentSucceededEvent(this.id.toString(), this.orderId.toString(), this.amount));
  }

  fail(): void {
    this.status = PaymentStatus.FAILED;
    this.updatedAt = new Date();
    this.apply(new PaymentFailedEvent(this.id.toString(), this.orderId.toString(), this.amount));
  }

  getId(): string {
    return this.id.toString();
  }

  getOrderId(): string {
    return this.orderId.toString();
  }

  getUserId(): string {
    return this.userId;
  }

  getAmount(): number {
    return this.amount;
  }

  getStatus(): PaymentStatus {
    return this.status;
  }

  getProvider(): string {
    return this.provider;
  }

  getProviderPaymentId(): string | null {
    return this.providerPaymentId;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }

  getUpdatedAt(): Date {
    return this.updatedAt;
  }
}