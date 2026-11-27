import type { ChargeInput, ChargeResult } from '@/modules/payments/domain/models/payment.model';

/** Output port for payment gateway adapters. */
export interface PaymentGatewayPort {
  charge(input: ChargeInput): Promise<ChargeResult>;
}
