import { Locale } from '@/shared/enum';
import { ptBRMessages } from './locales/pt-BR';
import { MessageKey } from './messages.enum';

export { MessageKey } from './messages.enum';

const dictionaries: Readonly<Record<Locale, Readonly<Record<MessageKey, string>>>> = {
  [Locale.PT_BR]: ptBRMessages,
};

export type MessageParams = Readonly<Record<string, string | number>>;

/**
 * Traduz uma chave de mensagem do server (padrão `pt-BR`), interpolando `{{param}}`.
 * Preparado para suportar outros locales no futuro via `Accept-Language`.
 */
export function t(key: MessageKey, params?: MessageParams, locale: Locale = Locale.PT_BR): string {
  const template = dictionaries[locale][key];
  if (params === undefined) {
    return template;
  }
  return template.replace(/\{\{(\w+)\}\}/g, (_match, name: string) => {
    const value = params[name];
    return value !== undefined ? String(value) : '';
  });
}
