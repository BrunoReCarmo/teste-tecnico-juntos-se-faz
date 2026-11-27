/** Address payload returned by the ViaCEP public API. */
export interface ViaCepAddress {
  /** Formatted postal code (e.g. `01001-000`). */
  readonly cep: string;
  /** Street name (`logradouro`). */
  readonly street: string;
  /** Neighborhood (`bairro`). */
  readonly neighborhood: string;
  /** City name (`localidade`). */
  readonly city: string;
  /** Two-letter state code (`uf`). */
  readonly state: string;
}

/** Options accepted by the `useViaCep` hook. */
export interface UseViaCepOptions {
  /** Raw or formatted CEP string (query runs automatically when 8 digits are present). */
  readonly cep: string;
}
