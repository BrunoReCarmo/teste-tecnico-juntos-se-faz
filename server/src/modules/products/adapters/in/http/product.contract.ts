import { z } from 'zod';
import type { ProductCategory } from '@/modules/products/domain/models/product.model';
import { MessageKey, t } from '@/shared/i18n';

export const PRODUCT_CATEGORIES: readonly ProductCategory[] = [
  'wearables',
  'audio',
  'computers',
  'mobile',
  'accessories',
];

export const validateCartItemSchema = z.object({
  productId: z
    .string({ error: t(MessageKey.PRODUCT_ID_REQUIRED) })
    .trim()
    .min(1, { error: t(MessageKey.PRODUCT_ID_REQUIRED) }),
  quantity: z
    .number({ error: t(MessageKey.PRODUCT_QUANTITY_NUMBER) })
    .int({ error: t(MessageKey.PRODUCT_QUANTITY_INT) })
    .min(1, { error: t(MessageKey.PRODUCT_QUANTITY_MIN) })
    .max(99, { error: t(MessageKey.PRODUCT_QUANTITY_MAX) }),
});

export type ValidateCartItemBody = z.infer<typeof validateCartItemSchema>;
