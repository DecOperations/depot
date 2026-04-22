import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: { default: 'depot — Deploy with wallet-native ownership', template: '%s | depot' },
  description:
    'A clean deploy platform for static apps, IPFS publishing, and programmable infrastructure.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'https://depot.dev'),
  openGraph: {
    type: 'website',
    siteName: 'depot',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="bg-surface-0 text-white antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
