import axios from 'axios';
import { ClientErrorCode, I18nNamespace, ServerErrorCode } from '@/enum';
import i18n from '@/i18n';
import { ApiError, type ApiErrorBody, type ApiFieldError } from './props';

const SERVER_ERROR_CODES: readonly string[] = Object.values(ServerErrorCode);

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isFieldError(value: unknown): value is ApiFieldError {
  return isRecord(value) && typeof value.field === 'string' && typeof value.message === 'string';
}

export function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (!isRecord(value) || !isRecord(value.error)) {
    return false;
  }
  const { code, message, details } = value.error;
  return (
    typeof code === 'string' &&
    SERVER_ERROR_CODES.includes(code) &&
    typeof message === 'string' &&
    (details === undefined || (Array.isArray(details) && details.every(isFieldError)))
  );
}

export function createUnexpectedResponseError(status: number | null): ApiError {
  return new ApiError(
    ClientErrorCode.UNEXPECTED_RESPONSE,
    i18n.t('errors.unexpectedResponse', { ns: I18nNamespace.COMMON }),
    status,
  );
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error) && error.response !== undefined) {
    const { status, data } = error.response;
    if (isApiErrorBody(data)) {
      return new ApiError(data.error.code, data.error.message, status, data.error.details ?? []);
    }
    return createUnexpectedResponseError(status);
  }

  return new ApiError(
    ClientErrorCode.NETWORK_ERROR,
    i18n.t('errors.network', { ns: I18nNamespace.COMMON }),
  );
}
