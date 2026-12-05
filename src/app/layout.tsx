import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const dmSans = localFont({
  src: './fonts/dm-sans.woff2',
  display: 'swap',
  variable: '--font-dm-sans',
  weight: '100 900',
});

export const metadata: Metadata = {
  title: 'LogBook · Dashboard Pekerjaan',
  description: 'Dashboard operasional untuk melacak pekerjaan, PIC, progres, dan tindak lanjut.',
};

export const viewport: Viewport = {
  themeColor: '#103b36',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={dmSans.variable}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
