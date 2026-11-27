import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { commonPtBR } from '@/i18n/locales/pt-BR/common';

export const metadata: Metadata = {
  title: commonPtBR.checkout.title,
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutLayout({ children }: { readonly children: ReactNode }) {
  return children;
}
