import { DomainError } from '@/modules/auth/domain/errors/auth.errors';
import { ApiErrorCode } from '@/shared/enum';
import { MessageKey, t } from '@/shared/i18n';

/** Internal error signaling that a payment gateway adapter has no credentials/URL configured. */
export class GatewayNotConfiguredError extends Error {
  constructor(message = 'Payment gateway is not configured') {
    super(message);
    this.name = 'GatewayNotConfiguredError';
  }
}

export class PaymentFailedError extends DomainError {
  readonly code = ApiErrorCode.PAYMENT_FAILED;

  constructor(message: string = t(MessageKey.PAYMENT_FAILED)) {
    super(message);
  }
}

export class PaymentGatewayUnavailableError extends PaymentFailedError {
  constructor() {
    super(t(MessageKey.PAYMENT_GATEWAY_UNAVAILABLE));
  }
}
