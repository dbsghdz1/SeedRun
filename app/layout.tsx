import type { Metadata } from 'next';
import { pretendard } from '@/_app/fonts';
import '@/_app/globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import { APP_NAME } from '@/shared/config';

export const metadata: Metadata = {
  title: APP_NAME,
  icons: './logo.svg',
  description:
    '가상 1,000만 원으로 실시간 코인 시세에 모의투자하고 수익률 순위를 확인하세요',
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
