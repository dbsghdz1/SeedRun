import type { Metadata } from 'next';
import { pretendard } from '@/_app/fonts';
import '@/_app/globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import { APP_NAME, SITE_URL } from '@/shared/config';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: APP_NAME,
  icons: '/logo.svg',
  description:
    '가상 1,000만 원으로 실시간 코인 시세에 모의투자하고 수익률을 확인하세요',
  verification: {
    google: 'C8C1at06eJ6m-QtFSo4s3DH2SL-dDu7cL9onffTvml8',
  },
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
