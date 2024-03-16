import { Controller, Post, Body, HttpCode, HttpStatus, Param } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { PaymentSucceededEvent, PaymentFailedEvent } from '../../domain/events/payment.events';
import { Logger } from '@nestjs/common';

@Controller('payments/webhook')
export class PaymentWebhookController {
  private readonly logger = new Logger(PaymentWebhookController.name);

  constructor(private readonly eventBus: EventBus) {}

  // Mock webhook endpoint for payment provider callbacks
  // In a real implementation, this would verify signatures and handle provider-specific payloads
  @Post(':provider')
  @HttpCode(HttpStatus.OK)
  async handleProviderWebhook(
    @Param('provider') provider: string,
    @Body() payload: any,
  ) {
    this.logger.log(`Received webhook from provider ${provider}`);

    // This is a mock implementation - in reality, we would:
    // 1. Verify the webhook signature
    // 2. Parse the provider-specific payload
    // 3. Extract payment ID and status
    // 4. Update our payment record accordingly

    // For demonstration, we'll simulate a successful payment
    // In a real system, the payload would contain actual payment data
    const mockPaymentId = payload.paymentId || 'mock-payment-id';
    const mockStatus = payload.status || 'succeeded';

    if (mockStatus === 'succeeded') {
      // Find the payment and mark it as successful
      // Note: In a real implementation, we'd need to access the payment repository
      // For now, we'll just emit the event directly
      const paymentSucceededEvent = new PaymentSucceededEvent(
        mockPaymentId,
        'mock-order-id', // This would come from the payment record
        100.00, // This would come from the payment record
      );

      await this.eventBus.publish(paymentSucceededEvent);
      this.logger.log(`Published payment.succeeded event for payment ${mockPaymentId}`);
    } else if (mockStatus === 'failed') {
      const paymentFailedEvent = new PaymentFailedEvent(
        mockPaymentId,
        'mock-order-id', // This would come from the payment record
        100.00, // This would come from the payment record
      );

      await this.eventBus.publish(paymentFailedEvent);
      this.logger.log(`Published payment.failed event for payment ${mockPaymentId}`);
    }

    return { received: true };
  }
}