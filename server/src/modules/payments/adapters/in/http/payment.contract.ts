import { z } from 'zod';
import { validateCartItemSchema } from '@/modules/products/adapters/in/http/product.contract';
import { MessageKey, t } from '@/shared/i18n';

export const checkoutRequestSchema = z.object({
  items: z
    .array(validateCartItemSchema, { error: t(MessageKey.PAYMENT_ITEMS_REQUIRED) })
    .min(1, { error: t(MessageKey.PAYMENT_ITEMS_REQUIRED) }),
});

export type CheckoutRequestBody = z.infer<typeof checkoutRequestSchema>;
