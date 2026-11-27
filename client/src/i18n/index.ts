import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nNamespace, Locale } from '@/enum';
import { ptBR } from './locales/pt-BR';

export const i18nResources = {
  [Locale.PT_BR]: ptBR,
} as const;

if (!i18next.isInitialized) {
  void i18next.use(initReactI18next).init({
    lng: Locale.PT_BR,
    fallbackLng: Locale.PT_BR,
    defaultNS: I18nNamespace.COMMON,
    ns: [I18nNamespace.COMMON, I18nNamespace.AUTH],
    resources: i18nResources,
    interpolation: {
      escapeValue: false,
    },
  });
}

export default i18next;
