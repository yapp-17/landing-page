import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'X-MAS — Christmas Not Found',
  description: '크리스마스가 없는 마을, X-MAS. 크리스마스 콘텐츠를 차단하고 평범한 12월 25일을 되찾으세요.',
  icons: { icon: { url: '/assets/favicon.png', type: 'image/png' } },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#080d1e',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
