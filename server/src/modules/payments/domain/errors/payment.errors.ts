import { DomainError } from '@/modules/auth/domain/errors/auth.errors';
import { ApiErrorCode } from '@/shared/enum';
import { MessageKey, t } from '@/shared/i18n';

export class PaymentFailedError extends DomainError {
  readonly code = ApiErrorCode.PAYMENT_FAILED;

  constructor() {
    super(t(MessageKey.PAYMENT_FAILED));
  }
}
