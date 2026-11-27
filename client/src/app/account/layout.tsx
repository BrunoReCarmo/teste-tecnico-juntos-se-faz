import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { commonPtBR } from '@/i18n/locales/pt-BR/common';

export const metadata: Metadata = {
  title: commonPtBR.account.title,
  description: commonPtBR.account.subtitle,
  robots: {
    index: false,
    follow: false,
  },
};

export default function AccountLayout({ children }: { readonly children: ReactNode }) {
  return children;
}
