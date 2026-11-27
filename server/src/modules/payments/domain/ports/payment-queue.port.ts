import type { PaymentJob } from '@/modules/payments/domain/models/payment.model';

/** Output port for asynchronous payment processing queues (swap InMemory for BullMQ/RabbitMQ/SQS). */
export interface PaymentQueuePort {
  enqueue(job: PaymentJob): Promise<void>;
}
