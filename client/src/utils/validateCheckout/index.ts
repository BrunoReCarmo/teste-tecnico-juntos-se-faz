import { PaymentMethod } from '@/enum';

export type CheckoutFormValues = {
  readonly fullName: string;
  readonly cpf: string;
  readonly cep: string;
  readonly street: string;
  readonly number: string;
  readonly complement: string;
  readonly neighborhood: string;
  readonly city: string;
  readonly state: string;
  readonly paymentMethod: PaymentMethod;
  readonly cardHolder: string;
  readonly cardNumber: string;
  readonly cardExpiry: string;
  readonly cardCvv: string;
  readonly installments: number;
};

export type CheckoutFormErrors = Partial<Record<keyof CheckoutFormValues, string>>;

const digits = (value: string) => value.replace(/\D/g, '');

export function maskCpf(raw: string): string {
  const d = digits(raw).slice(0, 11);
  return d
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function maskCep(raw: string): string {
  const d = digits(raw).slice(0, 8);
  return d.replace(/(\d{5})(\d)/, '$1-$2');
}

export function maskCardNumber(raw: string): string {
  const d = digits(raw).slice(0, 16);
  return d.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function maskExpiry(raw: string): string {
  const d = digits(raw).slice(0, 4);
  return d.replace(/(\d{2})(\d)/, '$1/$2');
}

export function validateCheckout(values: CheckoutFormValues): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};

  if (values.fullName.trim().length < 3) {
    errors.fullName = 'Informe o nome completo do destinatário.';
  }
  if (digits(values.cpf).length !== 11) {
    errors.cpf = 'Informe um CPF válido com 11 dígitos.';
  }
  if (digits(values.cep).length !== 8) {
    errors.cep = 'Informe um CEP válido com 8 dígitos.';
  }
  if (values.street.trim().length < 2) {
    errors.street = 'Informe o endereço (rua/avenida).';
  }
  if (values.number.trim().length < 1) {
    errors.number = 'Informe o número do endereço.';
  }
  if (values.neighborhood.trim().length < 2) {
    errors.neighborhood = 'Informe o bairro.';
  }
  if (values.city.trim().length < 2) {
    errors.city = 'Informe a cidade.';
  }
  if (!/^[A-Za-z]{2}$/.test(values.state.trim())) {
    errors.state = 'Informe a UF com 2 letras (ex.: SP).';
  }

  if (values.paymentMethod === PaymentMethod.CREDIT_CARD) {
    if (values.cardHolder.trim().length < 3) {
      errors.cardHolder = 'Informe o nome impresso no cartão.';
    }
    if (digits(values.cardNumber).length !== 16) {
      errors.cardNumber = 'Informe um número de cartão válido com 16 dígitos.';
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(values.cardExpiry.trim())) {
      errors.cardExpiry = 'Informe a validade no formato MM/AA.';
    }
    const cvvDigits = digits(values.cardCvv);
    if (cvvDigits.length !== 3 && cvvDigits.length !== 4) {
      errors.cardCvv = 'Informe um CVV válido (3 ou 4 dígitos).';
    }
  }

  return errors;
}
