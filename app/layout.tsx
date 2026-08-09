import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '放射線科専門医試験 演習',
  description: '年度・分野別に5択問題を演習できるアプリ（MVP）',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen text-gray-900">
        <div className="mx-auto max-w-2xl px-4 py-6">{children}</div>
      </body>
    </html>
  );
}
