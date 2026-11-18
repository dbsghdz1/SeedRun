import type { Metadata } from 'next';
import { pretendard } from '@/_app/fonts';
import '@/_app/globals.css';
import { ClerkProvider } from '@clerk/nextjs';

export const metadata: Metadata = {
  title: 'CoinPilot',
  description: 'CoinPilot',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${pretendard.variable} h-full antialiased`}>
      <ClerkProvider>
        <body className="min-h-full">{children}</body>
      </ClerkProvider>
    </html>
  );
}
