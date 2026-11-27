import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Locale } from '@/enum';
import { commonPtBR } from '@/i18n/locales/pt-BR/common';
import AuthProvider from '@/providers/AuthProvider';
import I18nProvider from '@/providers/I18nProvider';
import NotificationProvider from '@/providers/NotificationProvider';
import QueryProvider from '@/providers/QueryProvider';
import '@/styles/globals.scss';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: commonPtBR.metadata.title,
  description: commonPtBR.metadata.description,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang={Locale.PT_BR} className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <I18nProvider>
          <NotificationProvider>
            <QueryProvider>
              <AuthProvider>{children}</AuthProvider>
            </QueryProvider>
          </NotificationProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
