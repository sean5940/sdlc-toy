'use client';

// 스텁: 화면은 빈 div 만 그린다.
import Link from 'next/link';
import type React from 'react';
import type { School } from '../core/school';
import { usePlanner } from './PlannerProvider';
import {
  toyVentureGoR201ServiceGuideLink,
  toyVentureGoR201ServiceName,
  toyVentureGoR202ServiceGuideLink,
  toyVentureGoR202ServiceName,
  toyVentureGoR204ServiceGuideLink,
  toyVentureGoR204ServiceName,
  toyVentureGoR205ServiceGuideLink,
  toyVentureGoR205ServiceName,
  toyVentureGoR206ServiceGuideLink,
  toyVentureGoR206ServiceName,
  uxKey,
} from './uxKeys';

export function SchoolSearchScreen(): React.JSX.Element {
  return <div />;
}

export function ResultScreen(): React.JSX.Element {
  return <div />;
}

export function AlertPanel(): React.JSX.Element {
  return <div />;
}

export function ReportScreen(): React.JSX.Element {
  return <div />;
}

export function AboutScreen(): React.JSX.Element {
  return <div />;
}

export function GuideCalculator(props: { school: School }): React.JSX.Element {
  return <div />;
}

export function ConsentBanner(): React.JSX.Element {
  return <div />;
}

type FrameScreen = '01' | '02' | '04' | '05' | '06';

const serviceNameKeys: Record<FrameScreen, string> = {
  '01': toyVentureGoR201ServiceName,
  '02': toyVentureGoR202ServiceName,
  '04': toyVentureGoR204ServiceName,
  '05': toyVentureGoR205ServiceName,
  '06': toyVentureGoR206ServiceName,
};

const serviceGuideLinkKeys: Record<FrameScreen, string> = {
  '01': toyVentureGoR201ServiceGuideLink,
  '02': toyVentureGoR202ServiceGuideLink,
  '04': toyVentureGoR204ServiceGuideLink,
  '05': toyVentureGoR205ServiceGuideLink,
  '06': toyVentureGoR206ServiceGuideLink,
};

export function SiteHeader(props: { screen: FrameScreen }): React.JSX.Element {
  const { navigator } = usePlanner();
  return (
    <header className="border-b border-border px-4 py-3">
      <Link
        href="/"
        {...uxKey(serviceNameKeys[props.screen])}
        className="text-lg font-bold text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onClick={(event) => {
          event.preventDefault();
          navigator.replace('/');
        }}
      >
        가족 연휴 계산기
      </Link>
    </header>
  );
}

export function SiteFooter(props: { screen: FrameScreen }): React.JSX.Element {
  const { navigator } = usePlanner();
  return (
    <footer className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
      <a
        href="/about"
        {...uxKey(serviceGuideLinkKeys[props.screen])}
        aria-current={props.screen === '05' ? 'page' : undefined}
        className="underline focus-visible:ring-2 focus-visible:ring-ring"
        onClick={(event) => {
          event.preventDefault();
          navigator.push('/about');
        }}
      >
        서비스 안내
      </a>
    </footer>
  );
}
