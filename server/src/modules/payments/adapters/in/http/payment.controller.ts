import type { Request, Response } from 'express';
import type { ZodError } from 'zod';
import type { CheckoutUseCase } from '@/modules/payments/application/use-cases/checkout.use-case';
import type { ListUserTransactionsUseCase } from '@/modules/payments/application/use-cases/list-user-transactions.use-case';
import { PaymentFailedError } from '@/modules/payments/domain/errors/payment.errors';
import { OutOfStockError, ProductNotFoundError } from '@/modules/products/domain/errors/product.errors';
import { ApiErrorCode, HttpStatus } from '@/shared/enum';
import { apiError, type ApiFieldError } from '@/shared/http/api-error';
import { MessageKey, t } from '@/shared/i18n';
import { parsePagination } from '@/shared/pagination/pagination';
import { checkoutRequestSchema } from './payment.contract';

function toFieldErrors(error: ZodError): ApiFieldError[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.map(String).join('.') : 'body',
    message: issue.message,
  }));
}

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

    const pagination = parsePagination(req.query.page, req.query.limit, 10, 50);
    const result = await this.listTransactionsUseCase.execute(req.auth.sub, pagination);
    res.status(HttpStatus.OK).json(result);
  };

  readonly getTransaction = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    if (req.auth === undefined) {
      res.status(HttpStatus.UNAUTHORIZED).json(apiError(ApiErrorCode.UNAUTHORIZED, t(MessageKey.AUTH_REQUIRED)));
      return;
    }

    const transaction = await this.listTransactionsUseCase.findById(req.params.id, req.auth.sub);
    if (transaction === null) {
      res
        .status(HttpStatus.NOT_FOUND)
        .json(apiError(ApiErrorCode.TRANSACTION_NOT_FOUND, t(MessageKey.PAYMENT_TRANSACTION_NOT_FOUND)));
      return;
    }

    res.status(HttpStatus.OK).json({ transaction });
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
          apiError(ApiErrorCode.VALIDATION_ERROR, t(MessageKey.PAYMENT_CHECKOUT_INVALID_BODY), {
            details: toFieldErrors(parsed.error),
          }),
        );
      return;
    }

    try {
      const transaction = await this.checkoutUseCase.execute({
        userId: req.auth.sub,
        paymentMethod: parsed.data.paymentMethod,
        shipping: parsed.data.shipping,
        installments: parsed.data.card?.installments,
        items: parsed.data.items,
      });
      res.status(HttpStatus.ACCEPTED).json({ transaction, queueStatus: 'QUEUED' });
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
