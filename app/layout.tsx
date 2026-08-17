import type { Metadata } from 'next';
import localFont from 'next/font/local';
import '@/_app/globals.css';

const pretendard = localFont({
  src: '../src/_app/fonts/PretendardVariable.woff2',
  variable: '--font-pretendard',
  display: 'swap',
});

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
