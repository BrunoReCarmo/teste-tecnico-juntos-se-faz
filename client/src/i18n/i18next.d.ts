import 'i18next';
import type { I18nNamespace } from '@/enum';
import type { ptBR } from './locales/pt-BR';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: I18nNamespace.COMMON;
    resources: typeof ptBR;
  }
}
