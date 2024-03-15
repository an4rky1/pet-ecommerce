import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IPaymentRepository } from '../../../domain/ports/payment-repository.port';
import { Payment } from '../../../domain/aggregates/payment.aggregate';
import { PaymentEntity } from '../entities/payment.entity';
import { PaymentMapper } from '../mappers/payment.mapper';

@Injectable()
export class TypeOrmPaymentRepository implements IPaymentRepository {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly paymentRepo: Repository<PaymentEntity>,
    private readonly mapper: PaymentMapper,
  ) {}

  async findById(id: string): Promise<Payment | null> {
    const paymentEntity = await this.paymentRepo.findOne({
      where: { id },
    });
    if (!paymentEntity) return null;

    return this.mapper.toDomain(paymentEntity);
  }

  async save(payment: Payment): Promise<void> {
    const paymentEntity = this.mapper.toEntity(payment);
    await this.paymentRepo.save(paymentEntity);
  }

  async update(payment: Payment): Promise<void> {
    await this.save(payment);
  }
}