import type { Request, Response } from 'express';
import type { GetProductDetailUseCase } from '@/modules/products/application/use-cases/get-product-detail.use-case';
import type { ListProductsUseCase } from '@/modules/products/application/use-cases/list-products.use-case';
import type { ValidateCartItemUseCase } from '@/modules/products/application/use-cases/validate-cart-item.use-case';
import { OutOfStockError, ProductNotFoundError } from '@/modules/products/domain/errors/product.errors';
import type { ProductCategory } from '@/modules/products/domain/models/product.model';
import { ApiErrorCode, HttpStatus } from '@/shared/enum';
import { apiError } from '@/shared/http/api-error';
import { MessageKey, t } from '@/shared/i18n';
import { parsePagination } from '@/shared/pagination/pagination';
import { PRODUCT_CATEGORIES, validateCartItemSchema } from './product.contract';

function parseCategory(raw: unknown): ProductCategory | undefined {
  if (typeof raw === 'string' && (PRODUCT_CATEGORIES as readonly string[]).includes(raw)) {
    return raw as ProductCategory;
  }
  return undefined;
}

export class ProductController {
  constructor(
    private readonly listProductsUseCase: ListProductsUseCase,
    private readonly getProductDetailUseCase: GetProductDetailUseCase,
    private readonly validateCartItemUseCase: ValidateCartItemUseCase,
  ) {}

  readonly list = async (req: Request, res: Response): Promise<void> => {
    const category = parseCategory(req.query.category);
    const search = typeof req.query.q === 'string' ? req.query.q : undefined;
    const { page, limit } = parsePagination(req.query.page, req.query.limit, 12, 50);

    const result = await this.listProductsUseCase.execute({ category, search, page, limit });
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.status(HttpStatus.OK).json(result);
  };

  readonly detail = async (req: Request<{ idOrSlug: string }>, res: Response): Promise<void> => {
    try {
      const result = await this.getProductDetailUseCase.execute(req.params.idOrSlug);
      res.status(HttpStatus.OK).json(result);
    } catch (error: unknown) {
      if (error instanceof ProductNotFoundError) {
        res.status(HttpStatus.NOT_FOUND).json(apiError(ApiErrorCode.PRODUCT_NOT_FOUND, error.message));
        return;
      }
      throw error;
    }
  };

  readonly validateCartItem = async (req: Request, res: Response): Promise<void> => {
    const parsed = validateCartItemSchema.safeParse(req.body ?? {});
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
      const result = await this.validateCartItemUseCase.execute(parsed.data);
      res.status(HttpStatus.OK).json(result);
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
      throw error;
    }
  };
}
