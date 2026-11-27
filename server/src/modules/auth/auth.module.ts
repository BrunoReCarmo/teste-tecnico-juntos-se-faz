import type { Router } from 'express';
import { LoginUseCase } from './application/use-cases/login.use-case';
import type { PasswordHasher } from './domain/ports/password-hasher.port';
import type { TokenService } from './domain/ports/token-service.port';
import type { UserRepository } from './domain/ports/user-repository.port';
import { createAuthRouter } from './adapters/in/http/auth.routes';
import { LoginController } from './adapters/in/http/login.controller';

export interface AuthModuleDependencies {
  readonly userRepository: UserRepository;
  readonly passwordHasher: PasswordHasher;
  readonly tokenService: TokenService;
}

export interface AuthModule {
  readonly router: Router;
  readonly loginUseCase: LoginUseCase;
}

/** Composição do módulo: conecta os adaptadores aos ports do domínio. */
export function createAuthModule(deps: AuthModuleDependencies): AuthModule {
  const loginUseCase = new LoginUseCase(deps.userRepository, deps.passwordHasher, deps.tokenService);
  const router = createAuthRouter(new LoginController(loginUseCase));

  return { router, loginUseCase };
}
