import { useCallback, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { useRegister } from '@/api/useRegister/mutation';
import { RegisterField } from '@/enum';
import {
  hasRegisterErrors,
  validateRegister,
  type RegisterFormErrors,
  type RegisterFormValues,
} from '@/utils/validateRegister';
import type { UseRegisterFormOptions, UseRegisterFormResult } from './props';

export type { UseRegisterFormOptions, UseRegisterFormResult } from './props';

const INITIAL_VALUES: RegisterFormValues = { name: '', email: '', password: '', confirmPassword: '' };

/** Decoupled state and handlers for the user registration form. */
export function useRegisterForm({ apiBaseUrl, onSuccess }: UseRegisterFormOptions = {}): UseRegisterFormResult {
  const [values, setValues] = useState<RegisterFormValues>(INITIAL_VALUES);
  const [submitted, setSubmitted] = useState(false);

  const { mutate, isPending, error, fieldErrors, reset } = useRegister({ baseUrl: apiBaseUrl, onSuccess });

  const clientErrors = useMemo(() => validateRegister(values), [values]);

  const errors = useMemo<RegisterFormErrors>(
    () => ({ ...(submitted ? clientErrors : {}), ...fieldErrors }),
    [submitted, clientErrors, fieldErrors],
  );

  const formError = useMemo(
    () => (error !== null && !hasRegisterErrors(fieldErrors) ? error.message : null),
    [error, fieldErrors],
  );

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = event.target;
      if (
        name !== RegisterField.NAME &&
        name !== RegisterField.EMAIL &&
        name !== RegisterField.PASSWORD &&
        name !== RegisterField.CONFIRM_PASSWORD
      ) {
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
      if (!hasRegisterErrors(clientErrors)) {
        mutate({ name: values.name, email: values.email, password: values.password });
      }
    },
    [clientErrors, mutate, values],
  );

  return { values, errors, formError, isPending, handleChange, handleSubmit };
}
