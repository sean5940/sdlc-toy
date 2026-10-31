'use client';

import type React from 'react';
import { ConsentBanner, SiteFooter, SiteHeader } from './screens';

export type FrameScreen = '01' | '02' | '04' | '05' | '06';

// 경로로 머리글·바닥글 Key 의 화면 번호를 정한다. 03(알림 펼침)은 /result 안이라 02 를 쓴다.
// 없는 경로(404)도 01 로 둔다.
export function screenForPath(path: string): FrameScreen {
  if (path === '/result') return '02';
  if (path === '/report') return '04';
  if (path === '/about') return '05';
  if (path.startsWith('/schools/')) return '06';
  return '01';
}

export function AppFrame(props: { path: string; children: React.ReactNode }): React.JSX.Element {
  const screen = screenForPath(props.path);
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader screen={screen} />
      <main className="flex-1 px-4 py-6">{props.children}</main>
      <SiteFooter screen={screen} />
      <ConsentBanner />
    </div>
  );
}
