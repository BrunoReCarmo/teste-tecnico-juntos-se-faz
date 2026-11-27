import { I18nNamespace } from '@/enum';
import { authPtBR } from './auth';
import { commonPtBR } from './common';

export const ptBR = {
  [I18nNamespace.COMMON]: commonPtBR,
  [I18nNamespace.AUTH]: authPtBR,
} as const;
