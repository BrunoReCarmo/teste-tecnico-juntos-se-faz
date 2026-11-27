import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { commonPtBR } from '@/i18n/locales/pt-BR/common';

export const metadata: Metadata = {
  title: commonPtBR.store.categoriesTitle,
  description: commonPtBR.store.categoriesSubtitle,
};

export default function CategoriesLayout({ children }: { readonly children: ReactNode }) {
  return children;
}
