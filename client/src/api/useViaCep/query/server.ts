import axios from 'axios';
import { isRecord } from '@/api/baseApi';
import type { ViaCepAddress } from '../props';

const viaCepClient = axios.create({
  baseURL: 'https://viacep.com.br/ws',
  withCredentials: false,
});

/** Queries ViaCEP for a given 8-digit Brazilian CEP and returns normalized address fields. */
export async function fetchAddressByCep(cepDigits: string, signal?: AbortSignal): Promise<ViaCepAddress> {
  const response = await viaCepClient.get<unknown>(`/${cepDigits}/json/`, { signal });
  const data = response.data;

  if (!isRecord(data) || data.erro === true || data.erro === 'true') {
    throw new Error('CEP_NOT_FOUND');
  }

  return {
    cep: typeof data.cep === 'string' ? data.cep : cepDigits,
    street: typeof data.logradouro === 'string' ? data.logradouro : '',
    neighborhood: typeof data.bairro === 'string' ? data.bairro : '',
    city: typeof data.localidade === 'string' ? data.localidade : '',
    state: typeof data.uf === 'string' ? data.uf.toUpperCase() : '',
  };
}
