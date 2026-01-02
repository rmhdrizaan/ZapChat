import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Zapchat - Private, Real-time Communication',
  description: 'A calm, private, real-time chat system where identity is flexible, not forced.',
  keywords: ['chat', 'privacy', 'encrypted', 'messaging', 'schedule messages'],
  authors: [{ name: 'Zapchat Team' }],
  creator: 'Zapchat',
  themeColor: '#007aff',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}