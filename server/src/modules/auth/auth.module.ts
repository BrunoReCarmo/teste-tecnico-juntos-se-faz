import type { Router } from 'express';
import { createAuthRouter } from '@/modules/auth/adapters/in/http/auth.routes';
import { LoginController } from '@/modules/auth/adapters/in/http/login.controller';
import { InMemoryRefreshTokenRepository } from '@/modules/auth/adapters/out/persistence/in-memory-refresh-token.repository';
import { ChangePasswordUseCase } from '@/modules/auth/application/use-cases/change-password.use-case';
import { LoginUseCase } from '@/modules/auth/application/use-cases/login.use-case';
import { LogoutUseCase } from '@/modules/auth/application/use-cases/logout.use-case';
import { RefreshTokenUseCase } from '@/modules/auth/application/use-cases/refresh-token.use-case';
import { RegisterUseCase } from '@/modules/auth/application/use-cases/register.use-case';
import type { PasswordHasher } from '@/modules/auth/domain/ports/password-hasher.port';
import type { RefreshTokenRepository } from '@/modules/auth/domain/ports/refresh-token-repository.port';
import type { TokenService } from '@/modules/auth/domain/ports/token-service.port';
import type { UserRepository } from '@/modules/auth/domain/ports/user-repository.port';

export interface AuthModuleDependencies {
  readonly userRepository: UserRepository;
  readonly passwordHasher: PasswordHasher;
  readonly tokenService: TokenService;
  readonly refreshTokenRepository?: RefreshTokenRepository;
  readonly secureCookies?: boolean;
}

export interface AuthModule {
  readonly router: Router;
  readonly loginUseCase: LoginUseCase;
  readonly registerUseCase: RegisterUseCase;
  readonly refreshTokenUseCase: RefreshTokenUseCase;
  readonly logoutUseCase: LogoutUseCase;
}

/** Composição do módulo: conecta os adaptadores aos ports do domínio. */
export function createAuthModule(deps: AuthModuleDependencies): AuthModule {
  const refreshTokens = deps.refreshTokenRepository ?? new InMemoryRefreshTokenRepository();
  const loginUseCase = new LoginUseCase(deps.userRepository, deps.passwordHasher, deps.tokenService, refreshTokens);
  const registerUseCase = new RegisterUseCase(deps.userRepository, deps.passwordHasher, deps.tokenService, refreshTokens);
  const refreshTokenUseCase = new RefreshTokenUseCase(deps.userRepository, deps.tokenService, refreshTokens);
  const logoutUseCase = new LogoutUseCase(refreshTokens);
  const changePasswordUseCase = new ChangePasswordUseCase(deps.userRepository, deps.passwordHasher);

  const controller = new LoginController(
    loginUseCase,
    registerUseCase,
    refreshTokenUseCase,
    logoutUseCase,
    changePasswordUseCase,
    deps.userRepository,
    deps.secureCookies ?? false,
  );
  const router = createAuthRouter(controller, deps.tokenService);

  return { router, loginUseCase, registerUseCase, refreshTokenUseCase, logoutUseCase };
}
