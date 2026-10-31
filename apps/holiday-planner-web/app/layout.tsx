// 스텁: Pretendard 글꼴과 실제 구현 주입은 후속 task 에서 들어온다.
import type React from 'react';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
