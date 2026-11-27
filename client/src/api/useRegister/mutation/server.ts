import { baseApi, type BaseApiRequestOptions } from '@/api/baseApi';
import { isLoginResponse } from '@/api/useLogin/mutation/server';
import { AuthEndpoint } from '@/enum';
import type { RegisterRequest, RegisterResponse } from '../props';

/** HTTP layer for `POST /auth/register`, delegating error handling to `baseApi`. */
export function postRegister(
  payload: RegisterRequest,
  options: BaseApiRequestOptions = {},
): Promise<RegisterResponse> {
  return baseApi.post<RegisterResponse, RegisterRequest>(AuthEndpoint.REGISTER, payload, {
    ...options,
    validate: isLoginResponse,
  });
}
