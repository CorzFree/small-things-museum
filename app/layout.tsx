import type { Metadata } from 'next';
import './globals.css';

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
      'https://corzfree.cn/small-things-museum'
).replace(/\/$/, '');

export const metadata: Metadata = {
  referrer: 'no-referrer',
  metadataBase: new URL(`${siteUrl}/`),
  title: '小事典藏局 · Museum of Small Things',
  description: '把今天一件不起眼的小事，郑重其事地放进博物馆。',
  alternates: { canonical: siteUrl },
  icons: { icon: `${siteUrl}/favicon.svg` },
  openGraph: {
    title: '小事典藏局 · Museum of Small Things',
    description: '把今天的小事，郑重放进博物馆。',
    url: siteUrl,
    type: 'website',
    locale: 'zh_CN',
    images: [{
      url: `${siteUrl}/og.png`,
      width: 1536,
      height: 1024,
      alt: '小事典藏局：一只外卖盒被郑重陈列在博物馆展台上',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '小事典藏局 · Museum of Small Things',
    description: '把今天的小事，郑重放进博物馆。',
    images: [`${siteUrl}/og.png`],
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
