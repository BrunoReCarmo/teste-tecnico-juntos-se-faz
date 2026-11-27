'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useCheckout, useTransactionStatus } from '@/api/useTransactions';
import { useViaCep } from '@/api/useViaCep';
import Breadcrumb from '@/components/Breadcrumb';
import type { BreadcrumbItem } from '@/components/Breadcrumb/props';
import Button from '@/components/Button';
import Footer from '@/components/Footer';
import StoreSidebar from '@/components/StoreSidebar';
import TextField from '@/components/TextField';
import { I18nNamespace, PaymentMethod, TransactionStatus } from '@/enum';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useNotificationService } from '@/hooks/useNotificationService';
import { formatPrice } from '@/utils/formatPrice';
import {
  maskCardNumber,
  maskCep,
  maskCpf,
  maskExpiry,
  validateCheckout,
  type CheckoutFormValues,
} from '@/utils/validateCheckout';
import styles from './page.module.scss';

const INITIAL_FORM: CheckoutFormValues = {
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

const PAYMENT_METHODS: readonly PaymentMethod[] = [
  PaymentMethod.PIX,
  PaymentMethod.CREDIT_CARD,
  PaymentMethod.BOLETO,
];

export default function CheckoutPage() {
  const { t } = useTranslation(I18nNamespace.COMMON);
  const { user, isAuthenticated, openLoginModal } = useAuth();
  const { items, totalPriceCents, clearCart } = useCart();
  const notifications = useNotificationService();

  const [values, setValues] = useState<CheckoutFormValues>(() => ({
    ...INITIAL_FORM,
    fullName: user?.name ?? '',
  }));
  const [submitted, setSubmitted] = useState(false);
  const [trackedTxId, setTrackedTxId] = useState<string | null>(null);
  const handledTxRef = useRef<string | null>(null);

  const { mutateAsync: submitCheckout, isPending, error, fieldErrors, reset } = useCheckout();
  const { data: trackedData, isError: isTrackedError } = useTransactionStatus(trackedTxId);
  const { data: cepAddress, isFetching: isFetchingCep, isError: isCepError } = useViaCep({ cep: values.cep });

  // Valores efetivos: quando ViaCEP retorna dados, preenche automaticamente rua/bairro/cidade/UF.
  const effectiveValues = useMemo<CheckoutFormValues>(() => {
    if (cepAddress === undefined) {
      return values;
    }
    return {
      ...values,
      street: cepAddress.street || values.street,
      neighborhood: cepAddress.neighborhood || values.neighborhood,
      city: cepAddress.city || values.city,
      state: cepAddress.state || values.state,
    };
  }, [cepAddress, values]);

  const clientErrors = useMemo(() => validateCheckout(effectiveValues), [effectiveValues]);
  const hasClientErrors = useMemo(() => Object.keys(clientErrors).length > 0, [clientErrors]);

  const visibleError = useCallback(
    (field: keyof CheckoutFormValues, serverPath?: string): string | undefined => {
      if (serverPath !== undefined && fieldErrors[serverPath] !== undefined) {
        return fieldErrors[serverPath];
      }
      return submitted ? clientErrors[field] : undefined;
    },
    [clientErrors, fieldErrors, submitted],
  );

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = event.target;
      let formatted: string | number = value;

      if (name === 'cpf') formatted = maskCpf(value);
      else if (name === 'cep') formatted = maskCep(value);
      else if (name === 'cardNumber') formatted = maskCardNumber(value);
      else if (name === 'cardExpiry') formatted = maskExpiry(value);
      else if (name === 'state') formatted = value.toUpperCase().slice(0, 2);
      else if (name === 'cardCvv') formatted = value.replace(/\D/g, '').slice(0, 4);
      else if (name === 'installments') formatted = Number.parseInt(value, 10) || 1;

      setValues((current) => ({ ...current, [name]: formatted }));
      if (error !== null) {
        reset();
      }
    },
    [error, reset],
  );

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!isAuthenticated) {
        openLoginModal();
        return;
      }
      setSubmitted(true);
      if (hasClientErrors || items.length === 0) {
        return;
      }

      try {
        const res = await submitCheckout({
          items: items.map(({ product, quantity }) => ({ productId: product.id, quantity })),
          paymentMethod: effectiveValues.paymentMethod,
          shipping: {
            fullName: effectiveValues.fullName,
            cpf: effectiveValues.cpf,
            cep: effectiveValues.cep,
            street: effectiveValues.street,
            number: effectiveValues.number,
            complement: effectiveValues.complement || undefined,
            neighborhood: effectiveValues.neighborhood,
            city: effectiveValues.city,
            state: effectiveValues.state,
          },
          ...(effectiveValues.paymentMethod === PaymentMethod.CREDIT_CARD
            ? {
                card: {
                  holderName: effectiveValues.cardHolder,
                  number: effectiveValues.cardNumber,
                  expiry: effectiveValues.cardExpiry,
                  cvv: effectiveValues.cardCvv,
                  installments: effectiveValues.installments,
                },
              }
            : {}),
        });
        setTrackedTxId(res.transaction.id);
      } catch {
        // Error toast & fieldErrors already handled by useCheckout.
      }
    },
    [effectiveValues, hasClientErrors, isAuthenticated, items, openLoginModal, submitCheckout],
  );

  const breadcrumbItems = useMemo<readonly BreadcrumbItem[]>(
    () => [{ label: t('footer.storeLink'), href: '/' }, { label: t('checkout.title') }],
    [t],
  );

  const trackedStatus = isTrackedError
    ? TransactionStatus.FAILED
    : (trackedData?.transaction.status ?? TransactionStatus.PENDING);

  // Se o usuário já concluiu um pedido (carrinho foi limpo) e adicionou novos itens,
  // volta automaticamente para o formulário de checkout em vez de mostrar o status antigo.
  const showStatusCard =
    trackedTxId !== null && !(trackedStatus === TransactionStatus.APPROVED && items.length > 0);

  const handleResetCheckout = useCallback(() => {
    setTrackedTxId(null);
    handledTxRef.current = null;
    reset();
  }, [reset]);

  useEffect(() => {
    if (trackedTxId === null || handledTxRef.current === trackedTxId) {
      return;
    }
    if (trackedStatus === TransactionStatus.APPROVED) {
      handledTxRef.current = trackedTxId;
      clearCart();
      notifications.success({
        title: t('checkout.statusApprovedTitle'),
        subtitle: t('checkout.statusApprovedSubtitle', {
          ref: trackedData?.transaction.externalRef ?? '',
        }),
      });
    } else if (trackedStatus === TransactionStatus.FAILED) {
      handledTxRef.current = trackedTxId;
      notifications.error({
        title: t('checkout.statusFailedTitle'),
        subtitle: trackedData?.transaction.failureReason ?? t('checkout.errorTitle'),
      });
    }
  }, [clearCart, notifications, t, trackedData, trackedStatus, trackedTxId]);

  return (
    <div className={styles.shell}>
      <StoreSidebar />

      <main className={styles.main}>
        <div className={styles.container}>
          <Breadcrumb items={breadcrumbItems} />
          <h1 className={styles.title}>{t('checkout.title')}</h1>

          {showStatusCard ? (
            <section
              className={[
                styles.statusCard,
                trackedStatus === TransactionStatus.APPROVED ? styles.statusApproved : '',
                trackedStatus === TransactionStatus.FAILED ? styles.statusFailed : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-live="polite"
            >
              <h2 className={styles.sectionTitle}>
                {trackedStatus === TransactionStatus.APPROVED
                  ? t('checkout.statusApprovedTitle')
                  : trackedStatus === TransactionStatus.FAILED
                    ? t('checkout.statusFailedTitle')
                    : t('checkout.statusPendingTitle')}
              </h2>
              <p className={styles.methodDesc}>
                {trackedStatus === TransactionStatus.APPROVED
                  ? t('checkout.statusApprovedSubtitle', {
                      ref: trackedData?.transaction.externalRef ?? '',
                    })
                  : trackedStatus === TransactionStatus.FAILED
                    ? trackedData?.transaction.failureReason ?? error?.message ?? t('checkout.errorTitle')
                    : t('checkout.statusPendingSubtitle')}
              </p>
              <div className={styles.statusActions}>
                <Link href="/account" className={styles.linkBtn}>
                  {t('checkout.viewOrdersCta')}
                </Link>
                {trackedStatus === TransactionStatus.APPROVED && (
                  <Link href="/" className={styles.linkBtn}>
                    {t('store.backToStore')}
                  </Link>
                )}
                {trackedStatus === TransactionStatus.FAILED && (
                  <Button type="button" onClick={handleResetCheckout} style={{ width: 'auto' }}>
                    {t('checkout.tryAgainCta')}
                  </Button>
                )}
              </div>
            </section>
          ) : !isAuthenticated ? (
            <section className={styles.card}>
              <h2 className={styles.sectionTitle}>{t('account.unauthenticatedTitle')}</h2>
              <p className={styles.methodDesc}>{t('account.unauthenticatedSubtitle')}</p>
              <Button type="button" onClick={openLoginModal} style={{ width: 'auto', alignSelf: 'flex-start' }}>
                {t('store.loginAction')}
              </Button>
            </section>
          ) : items.length === 0 ? (
            <section className={styles.card}>
              <p className={styles.methodDesc}>{t('checkout.emptyCart')}</p>
              <Link href="/" className={styles.linkBtn} style={{ alignSelf: 'flex-start' }}>
                {t('store.backToStore')}
              </Link>
            </section>
          ) : (
            <form className={styles.grid} onSubmit={(e) => void handleSubmit(e)} noValidate>
              <div className={styles.formsColumn}>
                {error !== null && (
                  <div className={styles.errorBanner} role="alert">
                    {error.message}
                  </div>
                )}

                <section className={styles.card}>
                  <h2 className={styles.sectionTitle}>{t('checkout.shippingTitle')}</h2>
                  <div className={styles.fieldGrid}>
                    <div className={styles.fullSpan}>
                      <TextField
                        id="checkout-fullName"
                        name="fullName"
                        label={t('checkout.fields.fullName')}
                        value={values.fullName}
                        onChange={handleChange}
                        error={visibleError('fullName', 'shipping.fullName')}
                      />
                    </div>
                    <TextField
                      id="checkout-cpf"
                      name="cpf"
                      label={t('checkout.fields.cpf')}
                      placeholder="000.000.000-00"
                      value={values.cpf}
                      onChange={handleChange}
                      error={visibleError('cpf', 'shipping.cpf')}
                    />
                    <TextField
                      id="checkout-cep"
                      name="cep"
                      label={t('checkout.fields.cep')}
                      placeholder="00000-000"
                      value={effectiveValues.cep}
                      onChange={handleChange}
                      error={isCepError ? t('checkout.cepNotFound') : visibleError('cep', 'shipping.cep')}
                    />
                    {isFetchingCep && (
                      <p className={`${styles.methodDesc} ${styles.fullSpan}`}>{t('checkout.cepSearching')}</p>
                    )}
                    {cepAddress !== undefined && !isFetchingCep && (
                      <p className={`${styles.freeShipping} ${styles.fullSpan}`} style={{ fontSize: '0.75rem' }}>
                        {t('checkout.cepFilledHint')}
                      </p>
                    )}
                    <div className={styles.fullSpan}>
                      <TextField
                        id="checkout-street"
                        name="street"
                        label={t('checkout.fields.street')}
                        value={effectiveValues.street}
                        onChange={handleChange}
                        readOnly={Boolean(cepAddress?.street)}
                        error={visibleError('street', 'shipping.street')}
                      />
                    </div>
                    <TextField
                      id="checkout-number"
                      name="number"
                      label={t('checkout.fields.number')}
                      value={effectiveValues.number}
                      onChange={handleChange}
                      error={visibleError('number', 'shipping.number')}
                    />
                    <TextField
                      id="checkout-complement"
                      name="complement"
                      label={t('checkout.fields.complement')}
                      value={effectiveValues.complement}
                      onChange={handleChange}
                    />
                    <TextField
                      id="checkout-neighborhood"
                      name="neighborhood"
                      label={t('checkout.fields.neighborhood')}
                      value={effectiveValues.neighborhood}
                      onChange={handleChange}
                      readOnly={Boolean(cepAddress?.neighborhood)}
                      error={visibleError('neighborhood', 'shipping.neighborhood')}
                    />
                    <TextField
                      id="checkout-city"
                      name="city"
                      label={t('checkout.fields.city')}
                      value={effectiveValues.city}
                      onChange={handleChange}
                      readOnly={Boolean(cepAddress?.city)}
                      error={visibleError('city', 'shipping.city')}
                    />
                    <TextField
                      id="checkout-state"
                      name="state"
                      label={t('checkout.fields.state')}
                      placeholder="SP"
                      value={effectiveValues.state}
                      onChange={handleChange}
                      readOnly={Boolean(cepAddress?.state)}
                      error={visibleError('state', 'shipping.state')}
                    />
                  </div>
                </section>

                <section className={styles.card}>
                  <h2 className={styles.sectionTitle}>{t('checkout.paymentTitle')}</h2>

                  <div className={styles.methods} role="radiogroup" aria-label={t('checkout.paymentTitle')}>
                    {PAYMENT_METHODS.map((method) => {
                      const active = values.paymentMethod === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={[styles.methodCard, active ? styles.methodActive : '']
                            .filter(Boolean)
                            .join(' ')}
                          onClick={() => setValues((current) => ({ ...current, paymentMethod: method }))}
                        >
                          <span className={styles.methodName}>{t(`checkout.methods.${method}`)}</span>
                          <span className={styles.methodDesc}>{t(`checkout.methods.${method}Desc`)}</span>
                        </button>
                      );
                    })}
                  </div>

                  {values.paymentMethod === PaymentMethod.CREDIT_CARD && (
                    <div className={styles.fieldGrid}>
                      <div className={styles.fullSpan}>
                        <TextField
                          id="checkout-cardNumber"
                          name="cardNumber"
                          label={t('checkout.fields.cardNumber')}
                          placeholder="0000 0000 0000 0000"
                          value={values.cardNumber}
                          onChange={handleChange}
                          error={visibleError('cardNumber', 'card.number')}
                        />
                      </div>
                      <div className={styles.fullSpan}>
                        <TextField
                          id="checkout-cardHolder"
                          name="cardHolder"
                          label={t('checkout.fields.cardHolder')}
                          value={values.cardHolder}
                          onChange={handleChange}
                          error={visibleError('cardHolder', 'card.holderName')}
                        />
                      </div>
                      <TextField
                        id="checkout-cardExpiry"
                        name="cardExpiry"
                        label={t('checkout.fields.cardExpiry')}
                        placeholder="12/29"
                        value={values.cardExpiry}
                        onChange={handleChange}
                        error={visibleError('cardExpiry', 'card.expiry')}
                      />
                      <TextField
                        id="checkout-cardCvv"
                        name="cardCvv"
                        label={t('checkout.fields.cardCvv')}
                        placeholder="123"
                        value={values.cardCvv}
                        onChange={handleChange}
                        error={visibleError('cardCvv', 'card.cvv')}
                      />
                      <label className={`${styles.selectLabel} ${styles.fullSpan}`}>
                        {t('checkout.fields.installments')}
                        <select
                          name="installments"
                          className={styles.select}
                          value={values.installments}
                          onChange={handleChange}
                        >
                          {[1, 2, 3, 6, 10, 12].map((n) => (
                            <option key={n} value={n}>
                              {n}x de {formatPrice(Math.ceil(totalPriceCents / n))} sem juros
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  )}
                </section>
              </div>

              <aside className={styles.summary}>
                <h2 className={styles.sectionTitle}>{t('checkout.summaryTitle')}</h2>

                <div className={styles.summaryList}>
                  {items.map(({ product, quantity }) => (
                    <div key={product.id} className={styles.summaryItem}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={product.imageUrl} alt={product.name} className={styles.thumb} />
                      <div className={styles.itemInfo}>
                        <p className={styles.itemName}>{product.name}</p>
                        <p className={styles.itemQty}>{quantity}x</p>
                      </div>
                      <span className={styles.itemPrice}>{formatPrice(product.priceCents * quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className={styles.totals}>
                  <div className={styles.totalRow}>
                    <span>{t('checkout.shippingLabel')}</span>
                    <span className={styles.freeShipping}>{t('checkout.shippingFree')}</span>
                  </div>
                  <div className={`${styles.totalRow} ${styles.grandTotal}`}>
                    <span>{t('cart.total')}</span>
                    <strong>{formatPrice(totalPriceCents)}</strong>
                  </div>
                </div>

                <Button type="submit" loading={isPending} loadingLabel={t('checkout.processing')}>
                  {t('checkout.confirmAndPay')}
                </Button>
              </aside>
            </form>
          )}

          <Footer />
        </div>
      </main>
    </div>
  );
}
