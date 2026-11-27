import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { commonPtBR } from '@/i18n/locales/pt-BR/common';

export const metadata: Metadata = {
  title: 'Detalhes do Produto',
  description: commonPtBR.metadata.description,
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: commonPtBR.store.brand,
  },
};

export default function ProductDetailLayout({ children }: { readonly children: ReactNode }) {
  return children;
}
