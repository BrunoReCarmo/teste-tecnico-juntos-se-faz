import type { Router } from 'express';
import type { PaymentGatewayEnv } from '@/config/env';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';
import { createPaymentsRouter } from '@/modules/payments/adapters/in/http/payment.routes';
import { PaymentController } from '@/modules/payments/adapters/in/http/payment.controller';
import { JuntosSeFazGateway } from '@/modules/payments/adapters/out/gateways/juntos-se-faz.gateway';
import { PagsmileGateway } from '@/modules/payments/adapters/out/gateways/pagsmile.gateway';
import { ResilientPaymentGateway } from '@/modules/payments/adapters/out/gateways/resilient-payment.gateway';
import { InMemoryTransactionRepository } from '@/modules/payments/adapters/out/persistence/in-memory-transaction.repository';
import { CheckoutUseCase } from '@/modules/payments/application/use-cases/checkout.use-case';
import { ListUserTransactionsUseCase } from '@/modules/payments/application/use-cases/list-user-transactions.use-case';
import type { PaymentGatewayPort } from '@/modules/payments/domain/ports/payment-gateway.port';
import type { TransactionRepository } from '@/modules/payments/domain/ports/transaction-repository.port';
import { InMemoryProductRepository } from '@/modules/products/adapters/out/persistence/in-memory-product.repository';
import type { ProductRepository } from '@/modules/products/domain/ports/product-repository.port';

export interface PaymentsModuleDependencies {
  readonly productRepository?: ProductRepository;
  readonly transactionRepository?: TransactionRepository;
  readonly paymentGateway?: PaymentGatewayPort;
  readonly paymentEnv?: PaymentGatewayEnv;
  readonly tokenService: TokenService;
}

export function createPaymentsModule(deps: PaymentsModuleDependencies): { readonly router: Router } {
  const products = deps.productRepository ?? new InMemoryProductRepository();
  const transactions = deps.transactionRepository ?? new InMemoryTransactionRepository();
  const gateway =
    deps.paymentGateway ??
    new ResilientPaymentGateway(
      new JuntosSeFazGateway({
        apiUrl: deps.paymentEnv?.juntosSeFazApiUrl,
        apiKey: deps.paymentEnv?.juntosSeFazApiKey,
      }),
      new PagsmileGateway({
        apiUrl: deps.paymentEnv?.pagsmileApiUrl,
        appId: deps.paymentEnv?.pagsmileAppId,
        securityKey: deps.paymentEnv?.pagsmileSecurityKey,
      }),
    );

  const controller = new PaymentController(
    new CheckoutUseCase(products, gateway, transactions),
    new ListUserTransactionsUseCase(transactions),
  );

  return { router: createPaymentsRouter(controller, deps.tokenService) };
}
