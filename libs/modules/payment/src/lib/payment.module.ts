import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from '@org/core';
import { EventBus } from '@nestjs/cqrs';
import { PaymentEntity } from './infrastructure/persistence/entities/payment.entity';
import { TypeOrmPaymentRepository } from './infrastructure/persistence/repositories/payment.repository.impl';
import { PaymentMapper } from './infrastructure/persistence/mappers/payment.mapper';
import { OrgOrderModule } from '@org/order';
import { OrgUserModule } from '@org/user';
import { IPaymentRepository } from './domain/ports/payment-repository.port';
import { CreatePaymentIntentHandler } from './application/handlers/create-payment-intent.handler';
import { PaymentSuccessHandler } from './application/event-handlers/payment-success.handler';
import { PaymentRestController } from './presentation/rest/payment-rest.controller';
import { PaymentWebhookController } from './presentation/rest/payment-webhook.controller';
import { PaymentGrpcController } from './presentation/grpc/payment-grpc.controller';

const CommandHandlers = [
  CreatePaymentIntentHandler,
];

const EventHandlers = [
  PaymentSuccessHandler,
];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      PaymentEntity,
    ]),
    RedisModule,
    OrgOrderModule,
    OrgUserModule,
  ],
  controllers: [
    PaymentRestController,
    PaymentWebhookController,
    PaymentGrpcController,
  ],
  providers: [
    ...CommandHandlers,
    ...EventHandlers,
    { provide: IPaymentRepository, useClass: TypeOrmPaymentRepository },
    PaymentMapper,
    EventBus,
  ],
  exports: [IPaymentRepository, CqrsModule],
})
export class OrgPaymentModule {}