import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Locale } from '@/enum';
import { commonPtBR } from '@/i18n/locales/pt-BR/common';
import AuthProvider from '@/providers/AuthProvider';
import CartProvider from '@/providers/CartProvider';
import I18nProvider from '@/providers/I18nProvider';
import NotificationProvider from '@/providers/NotificationProvider';
import QueryProvider from '@/providers/QueryProvider';
import SearchProvider from '@/providers/SearchProvider';
import ThemeProvider from '@/providers/ThemeProvider';
import '@/styles/globals.scss';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: commonPtBR.metadata.title,
    template: `%s | ${commonPtBR.store.brand}`,
  },
  description: commonPtBR.metadata.description,
  keywords: [
    'Juntos se Faz',
    'loja de eletrônicos',
    'Apple Watch',
    'AirPods Pro',
    'AirPods Max',
    'MacBook Pro',
    'iPhone 15 Pro',
    'iPad Pro',
    'acessórios tech',
  ],
  authors: [{ name: commonPtBR.store.brand }],
  creator: commonPtBR.store.brand,
  publisher: commonPtBR.store.brand,
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: '/',
    siteName: commonPtBR.store.brand,
    title: commonPtBR.metadata.title,
    description: commonPtBR.metadata.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: commonPtBR.metadata.title,
    description: commonPtBR.metadata.description,
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang={Locale.PT_BR} data-theme="dark" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <ThemeProvider>
          <I18nProvider>
            <NotificationProvider>
              <QueryProvider>
                <AuthProvider>
                  <CartProvider>
                    <SearchProvider>{children}</SearchProvider>
                  </CartProvider>
                </AuthProvider>
              </QueryProvider>
            </NotificationProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
