import type { Request, Response } from 'express';
import type { CheckoutUseCase } from '@/modules/payments/application/use-cases/checkout.use-case';
import type { ListUserTransactionsUseCase } from '@/modules/payments/application/use-cases/list-user-transactions.use-case';
import { PaymentFailedError } from '@/modules/payments/domain/errors/payment.errors';
import { OutOfStockError, ProductNotFoundError } from '@/modules/products/domain/errors/product.errors';
import { ApiErrorCode, HttpStatus } from '@/shared/enum';
import { apiError } from '@/shared/http/api-error';
import { MessageKey, t } from '@/shared/i18n';
import { checkoutRequestSchema } from './payment.contract';

export class PaymentController {
  constructor(
    private readonly checkoutUseCase: CheckoutUseCase,
    private readonly listTransactionsUseCase: ListUserTransactionsUseCase,
  ) {}

  readonly listTransactions = async (req: Request, res: Response): Promise<void> => {
    if (req.auth === undefined) {
      res.status(HttpStatus.UNAUTHORIZED).json(apiError(ApiErrorCode.UNAUTHORIZED, t(MessageKey.AUTH_REQUIRED)));
      return;
    }

    const transactions = await this.listTransactionsUseCase.execute(req.auth.sub);
    res.status(HttpStatus.OK).json({ transactions });
  };

  readonly checkout = async (req: Request, res: Response): Promise<void> => {
    if (req.auth === undefined) {
      res.status(HttpStatus.UNAUTHORIZED).json(apiError(ApiErrorCode.UNAUTHORIZED, t(MessageKey.AUTH_REQUIRED)));
      return;
    }

    const parsed = checkoutRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res
        .status(HttpStatus.BAD_REQUEST)
        .json(
          apiError(
            ApiErrorCode.VALIDATION_ERROR,
            parsed.error.issues[0]?.message ?? t(MessageKey.COMMON_INVALID_DATA),
          ),
        );
      return;
    }

    try {
      const transaction = await this.checkoutUseCase.execute({
        userId: req.auth.sub,
        items: parsed.data.items,
      });
      res.status(HttpStatus.OK).json({ transaction });
    } catch (error: unknown) {
      if (error instanceof ProductNotFoundError) {
        res.status(HttpStatus.NOT_FOUND).json(apiError(ApiErrorCode.PRODUCT_NOT_FOUND, error.message));
        return;
      }
      if (error instanceof OutOfStockError) {
        res
          .status(HttpStatus.CONFLICT)
          .json(apiError(ApiErrorCode.OUT_OF_STOCK, error.message, { availableStock: error.availableStock }));
        return;
      }
      if (error instanceof PaymentFailedError) {
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json(apiError(ApiErrorCode.PAYMENT_FAILED, error.message));
        return;
      }
      throw error;
    }
  };
}
