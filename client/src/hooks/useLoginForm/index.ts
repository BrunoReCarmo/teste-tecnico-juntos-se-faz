import { useCallback, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { useLogin } from '@/api/useLogin/mutation';
import type { LoginFieldErrors } from '@/api/useLogin/mutation/props';
import type { LoginRequest } from '@/api/useLogin/props';
import { LoginField } from '@/enum';
import { hasErrors, validateLogin } from '@/utils/validateLogin';
import type { UseLoginFormOptions, UseLoginFormResult } from './props';

export type { UseLoginFormOptions, UseLoginFormResult } from './props';

const INITIAL_VALUES: LoginRequest = { email: '', password: '' };

/** Estado e handlers do formulário de login, desacoplados da camada de UI. */
export function useLoginForm({ apiBaseUrl, onSuccess }: UseLoginFormOptions = {}): UseLoginFormResult {
  const [values, setValues] = useState<LoginRequest>(INITIAL_VALUES);
  const [submitted, setSubmitted] = useState(false);

  const { mutate, isPending, isSuccess, data, error, fieldErrors, reset } = useLogin({ baseUrl: apiBaseUrl, onSuccess });

  const clientErrors = useMemo(() => validateLogin(values), [values]);

  // Erros do client só aparecem após a primeira tentativa; erros do server têm precedência.
  const errors = useMemo<LoginFieldErrors>(
    () => ({ ...(submitted ? clientErrors : {}), ...fieldErrors }),
    [submitted, clientErrors, fieldErrors],
  );

  const formError = useMemo(
    () => (error !== null && !hasErrors(fieldErrors) ? error.message : null),
    [error, fieldErrors],
  );

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = event.target;
      if (name !== LoginField.EMAIL && name !== LoginField.PASSWORD) {
        return;
      }
      setValues((current) => ({ ...current, [name]: value }));
      if (error !== null) {
        reset();
      }
    },
    [error, reset],
  );

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setSubmitted(true);
      if (!hasErrors(clientErrors)) {
        mutate(values);
      }
    },
    [clientErrors, mutate, values],
  );

  return {
    values,
    errors,
    formError,
    isPending,
    isSuccess,
    user: data?.user ?? null,
    handleChange,
    handleSubmit,
  };
}
