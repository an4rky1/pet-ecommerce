import { Injectable } from '@nestjs/common';
import { Payment } from '../../../domain/aggregates/payment.aggregate';
import { PaymentId } from '../../../domain/value-objects/payment-id.vo';
import type { PaymentEntity } from '../entities/payment.entity';

@Injectable()
export class PaymentMapper {
  toDomain(paymentEntity: PaymentEntity): Payment {
    const payment = new Payment(
      new PaymentId(paymentEntity.id),
      paymentEntity.orderId,
      paymentEntity.userId,
      paymentEntity.amount,
      paymentEntity.status,
      paymentEntity.provider,
      paymentEntity.providerPaymentId,
      paymentEntity.createdAt,
      paymentEntity.updatedAt,
    );

    return payment;
  }

  toEntity(domain: Payment): PaymentEntity {
    const entity = new PaymentEntity();
    entity.id = domain.getId();
    entity.orderId = domain.getOrderId();
    entity.userId = domain.getUserId();
    entity.amount = domain.getAmount();
    entity.status = domain.getStatus();
    entity.provider = domain.getProvider();
    entity.providerPaymentId = domain.getProviderPaymentId();
    entity.createdAt = domain.getCreatedAt();
    entity.updatedAt = domain.getUpdatedAt();
    return entity;
  }
}