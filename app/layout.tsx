import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '小事典藏局 · Museum of Small Things',
  description: '把今天一件不起眼的小事，郑重其事地放进博物馆。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
