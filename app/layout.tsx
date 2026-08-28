import type { Metadata } from 'next';
import { pretendard } from '@/_app/fonts';
import {
  ClerkProvider,
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from '@clerk/nextjs';
import '@/_app/globals.css';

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
