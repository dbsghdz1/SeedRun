import type { Metadata } from 'next';
import { pretendard } from '@/_app/fonts';
import '@/_app/globals.css';

export const metadata: Metadata = {
  title: 'MyCryptoDiary',
  description: '다이어리',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${pretendard.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
