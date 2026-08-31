import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://small-things-museum-0831.abuzz-star-0467.chatgpt.site'),
  title: '小事典藏局 · Museum of Small Things',
  description: '把今天一件不起眼的小事，郑重其事地放进博物馆。',
  alternates: { canonical: '/' },
  openGraph: {
    title: '小事典藏局 · Museum of Small Things',
    description: '把今天的小事，郑重放进博物馆。',
    type: 'website',
    locale: 'zh_CN',
    images: [{
      url: '/og.png',
      width: 1536,
      height: 1024,
      alt: '小事典藏局：一只外卖盒被郑重陈列在博物馆展台上',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '小事典藏局 · Museum of Small Things',
    description: '把今天的小事，郑重放进博物馆。',
    images: ['/og.png'],
  },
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
