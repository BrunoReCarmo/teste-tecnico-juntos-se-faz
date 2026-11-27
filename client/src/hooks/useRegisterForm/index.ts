import { useCallback, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { useRegister } from '@/api/useRegister/mutation';
import type { RegisterFieldErrors } from '@/api/useRegister/mutation/props';
import type { RegisterRequest } from '@/api/useRegister/props';
import { RegisterField } from '@/enum';
import { hasRegisterErrors, validateRegister } from '@/utils/validateRegister';
import type { UseRegisterFormOptions, UseRegisterFormResult } from './props';

export type { UseRegisterFormOptions, UseRegisterFormResult } from './props';

const INITIAL_VALUES: RegisterRequest = { name: '', email: '', password: '' };

/** Decoupled state and handlers for the user registration form. */
export function useRegisterForm({ apiBaseUrl, onSuccess }: UseRegisterFormOptions = {}): UseRegisterFormResult {
  const [values, setValues] = useState<RegisterRequest>(INITIAL_VALUES);
  const [submitted, setSubmitted] = useState(false);

  const { mutate, isPending, error, fieldErrors, reset } = useRegister({ baseUrl: apiBaseUrl, onSuccess });

  const clientErrors = useMemo(() => validateRegister(values), [values]);

  const errors = useMemo<RegisterFieldErrors>(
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
      if (name !== RegisterField.NAME && name !== RegisterField.EMAIL && name !== RegisterField.PASSWORD) {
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
        mutate(values);
      }
    },
    [clientErrors, mutate, values],
  );

  return { values, errors, formError, isPending, handleChange, handleSubmit };
}
