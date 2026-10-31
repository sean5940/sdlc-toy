'use client';

// 스텁: 화면은 빈 div 만 그린다.
import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import type React from 'react';
import type { School } from '../core/school';
import type { ConsentChoice } from '../storage/plannerStore';
import { usePlanner } from './PlannerProvider';
import {
  toyVentureGoR201ConsentAcceptButton,
  toyVentureGoR201ConsentBanner,
  toyVentureGoR201ConsentRejectButton,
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

// 서버 렌더와 첫 하이드레이션에서는 선택을 읽지 않는다. 저장된 선택을 읽는 클라이언트와
// 정적 HTML 이 어긋나지 않게 mounted 뒤에만 값을 쓴다.
function subscribeNever(): () => void {
  return () => {};
}

function useConsent(): { consent: ConsentChoice | null; mounted: boolean } {
  const { analytics } = usePlanner();
  const consent = useSyncExternalStore(
    (listener) => analytics.subscribe(listener),
    () => analytics.consent,
    () => null,
  );
  // 서버 스냅샷은 false, 하이드레이션 뒤 클라이언트 스냅샷은 true 라 마운트 뒤에만 true 가 된다.
  const mounted = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  return { consent, mounted };
}

const consentButtonClass =
  'min-h-11 min-w-20 rounded-md border border-border bg-secondary px-4 text-secondary-foreground focus-visible:ring-2 focus-visible:ring-ring';

export function ConsentBanner(): React.JSX.Element | null {
  const { analytics } = usePlanner();
  const { consent, mounted } = useConsent();
  if (!mounted || consent !== null) return null;
  return (
    <section
      role="region"
      aria-label="분석 쿠키 동의"
      {...uxKey(toyVentureGoR201ConsentBanner)}
      className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-border bg-card px-4 py-3 text-card-foreground"
    >
      <p className="flex-1 text-sm">방문 통계를 내려고 분석 쿠키를 써도 될까요? 고르기 전에는 아무것도 보내지 않아요.</p>
      <div className="flex gap-2">
        <button
          type="button"
          data-sdlc-consent="accept"
          {...uxKey(toyVentureGoR201ConsentAcceptButton)}
          className={consentButtonClass}
          onClick={() => analytics.setConsent('granted')}
        >
          동의
        </button>
        <button
          type="button"
          data-sdlc-consent="reject"
          {...uxKey(toyVentureGoR201ConsentRejectButton)}
          className={consentButtonClass}
          onClick={() => analytics.setConsent('denied')}
        >
          거절
        </button>
      </div>
    </section>
  );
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
