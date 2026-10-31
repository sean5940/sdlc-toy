import type { Metadata } from 'next';
import type React from 'react';
import { AppShell } from '../src/ui/AppShell';
import './globals.css';

export const metadata: Metadata = {
  title: '가족 연휴 계산기',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
