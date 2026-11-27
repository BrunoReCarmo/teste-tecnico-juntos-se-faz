import { z } from 'zod';
import { validateCartItemSchema } from '@/modules/products/adapters/in/http/product.contract';
import { MessageKey, t } from '@/shared/i18n';

const digitsOnly = (value: string) => value.replace(/\D/g, '');

const shippingSchema = z.object({
  fullName: z
    .string({ error: t(MessageKey.PAYMENT_SHIPPING_NAME_REQUIRED) })
    .trim()
    .min(3, { error: t(MessageKey.PAYMENT_SHIPPING_NAME_REQUIRED) }),
  cpf: z
    .string({ error: t(MessageKey.PAYMENT_SHIPPING_CPF_INVALID) })
    .transform(digitsOnly)
    .refine((v) => v.length === 11, { error: t(MessageKey.PAYMENT_SHIPPING_CPF_INVALID) }),
  cep: z
    .string({ error: t(MessageKey.PAYMENT_SHIPPING_CEP_INVALID) })
    .transform(digitsOnly)
    .refine((v) => v.length === 8, { error: t(MessageKey.PAYMENT_SHIPPING_CEP_INVALID) }),
  street: z
    .string({ error: t(MessageKey.PAYMENT_SHIPPING_STREET_REQUIRED) })
    .trim()
    .min(2, { error: t(MessageKey.PAYMENT_SHIPPING_STREET_REQUIRED) }),
  number: z
    .string({ error: t(MessageKey.PAYMENT_SHIPPING_NUMBER_REQUIRED) })
    .trim()
    .min(1, { error: t(MessageKey.PAYMENT_SHIPPING_NUMBER_REQUIRED) }),
  complement: z.string().trim().optional(),
  neighborhood: z
    .string({ error: t(MessageKey.PAYMENT_SHIPPING_NEIGHBORHOOD_REQUIRED) })
    .trim()
    .min(2, { error: t(MessageKey.PAYMENT_SHIPPING_NEIGHBORHOOD_REQUIRED) }),
  city: z
    .string({ error: t(MessageKey.PAYMENT_SHIPPING_CITY_REQUIRED) })
    .trim()
    .min(2, { error: t(MessageKey.PAYMENT_SHIPPING_CITY_REQUIRED) }),
  state: z
    .string({ error: t(MessageKey.PAYMENT_SHIPPING_STATE_INVALID) })
    .trim()
    .toUpperCase()
    .refine((v) => /^[A-Z]{2}$/.test(v), { error: t(MessageKey.PAYMENT_SHIPPING_STATE_INVALID) }),
});

const cardSchema = z.object({
  holderName: z
    .string({ error: t(MessageKey.PAYMENT_CARD_HOLDER_REQUIRED) })
    .trim()
    .min(3, { error: t(MessageKey.PAYMENT_CARD_HOLDER_REQUIRED) }),
  number: z
    .string({ error: t(MessageKey.PAYMENT_CARD_NUMBER_INVALID) })
    .transform(digitsOnly)
    .refine((v) => v.length === 16, { error: t(MessageKey.PAYMENT_CARD_NUMBER_INVALID) }),
  expiry: z
    .string({ error: t(MessageKey.PAYMENT_CARD_EXPIRY_INVALID) })
    .trim()
    .refine((v) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(v), { error: t(MessageKey.PAYMENT_CARD_EXPIRY_INVALID) }),
  cvv: z
    .string({ error: t(MessageKey.PAYMENT_CARD_CVV_INVALID) })
    .transform(digitsOnly)
    .refine((v) => v.length === 3 || v.length === 4, { error: t(MessageKey.PAYMENT_CARD_CVV_INVALID) }),
  installments: z.number().int().min(1).max(12).default(1),
});

export const checkoutRequestSchema = z
  .object({
    items: z
      .array(validateCartItemSchema, { error: t(MessageKey.PAYMENT_ITEMS_REQUIRED) })
      .min(1, { error: t(MessageKey.PAYMENT_ITEMS_REQUIRED) }),
    paymentMethod: z.enum(['PIX', 'CREDIT_CARD', 'BOLETO'], {
      error: t(MessageKey.PAYMENT_METHOD_INVALID),
    }).default('PIX'),
    shipping: shippingSchema.optional(),
    card: cardSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === 'CREDIT_CARD' && data.card === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['card', 'number'],
        message: t(MessageKey.PAYMENT_CARD_NUMBER_INVALID),
      });
    }
  });

export type CheckoutRequestBody = z.infer<typeof checkoutRequestSchema>;
