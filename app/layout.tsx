import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'X-MAS — 크리스마스 OFF',
  description: '크리스마스 관련 콘텐츠를 차단하고 포인트를 모으는 Chrome 확장 프로그램.',
  icons: { icon: { url: '/assets/favicon.png', type: 'image/png' } },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#081327',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
