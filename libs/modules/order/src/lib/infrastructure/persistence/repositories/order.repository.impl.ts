import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IOrderRepository } from '../../../domain/ports/order-repository.port';
import { Order } from '../../../domain/aggregates/order.aggregate';
import { OrderEntity, OrderItemEntity } from '../entities';
import { OrderMapper } from '../mappers/order.mapper';

@Injectable()
export class TypeOrmOrderRepository implements IOrderRepository {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepo: Repository<OrderEntity>,
    @InjectRepository(OrderItemEntity)
    private readonly orderItemRepo: Repository<OrderItemEntity>,
    private readonly mapper: OrderMapper,
  ) {}

  async findById(id: string): Promise<Order | null> {
    const orderEntity = await this.orderRepo.findOne({
      where: { id },
      relations: ['items'],
    });
    if (!orderEntity) return null;

    return this.mapper.toDomain(orderEntity);
  }

  async save(order: Order): Promise<void> {
    const orderEntity = this.mapper.toEntity(order);
    await this.orderRepo.save(orderEntity);
  }

  async update(order: Order): Promise<void> {
    await this.save(order);
  }
}