import { DomainError } from '@/modules/auth/domain/errors/auth.errors';
import { ApiErrorCode } from '@/shared/enum';
import { MessageKey, t } from '@/shared/i18n';

export class ProductNotFoundError extends DomainError {
  readonly code = ApiErrorCode.PRODUCT_NOT_FOUND;

  constructor() {
    super(t(MessageKey.PRODUCT_NOT_FOUND));
  }
}

export class OutOfStockError extends DomainError {
  readonly code = ApiErrorCode.OUT_OF_STOCK;

  constructor(readonly availableStock: number) {
    super(
      availableStock === 0
        ? t(MessageKey.PRODUCT_OUT_OF_STOCK_ZERO)
        : t(MessageKey.PRODUCT_OUT_OF_STOCK_LIMITED, { available: availableStock }),
    );
  }
}
