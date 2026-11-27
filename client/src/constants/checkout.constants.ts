import { PaymentMethod } from '@/enum';
import type { CheckoutFormValues } from '@/utils/validateCheckout';

/** Initial blank state for the checkout form. */
export const INITIAL_CHECKOUT_FORM: CheckoutFormValues = {
  fullName: '',
  cpf: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
  paymentMethod: PaymentMethod.PIX,
  cardHolder: '',
  cardNumber: '',
  cardExpiry: '',
  cardCvv: '',
  installments: 1,
};

/** Supported checkout payment methods in display order. */
export const PAYMENT_METHODS: readonly PaymentMethod[] = [
  PaymentMethod.PIX,
  PaymentMethod.CREDIT_CARD,
  PaymentMethod.BOLETO,
];

/** Available interest-free credit card installment counts. */
export const INSTALLMENT_OPTIONS: readonly number[] = [1, 2, 3, 6, 10, 12];
