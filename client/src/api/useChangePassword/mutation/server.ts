import { baseApi, isRecord, type BaseApiRequestOptions } from '@/api/baseApi';
import { AuthEndpoint } from '@/enum';
import type { ChangePasswordRequest, ChangePasswordResponse } from '../props';

function isChangePasswordResponse(value: unknown): value is ChangePasswordResponse {
  return isRecord(value) && typeof value.message === 'string';
}

/** Sends `PATCH /auth/password` to update the authenticated user's password. */
export function patchChangePassword(
  payload: ChangePasswordRequest,
  options: BaseApiRequestOptions = {},
): Promise<ChangePasswordResponse> {
  return baseApi.patch<ChangePasswordResponse, ChangePasswordRequest>(AuthEndpoint.CHANGE_PASSWORD, payload, {
    ...options,
    validate: isChangePasswordResponse,
  });
}
