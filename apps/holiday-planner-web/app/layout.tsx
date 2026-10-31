import type { Metadata } from 'next';
import type React from 'react';
import { siteUrl } from '../src/build/apiOrigin';
import { homeDescription, serviceName } from '../src/build/seo';
import { AppShell } from '../src/ui/AppShell';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: serviceName,
  description: homeDescription,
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
