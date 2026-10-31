'use client';

import { useMemo, useState } from 'react';
import type React from 'react';
import type { PlannerApi } from '../api/plannerApi';
import type { PlannerAnalytics } from '../analytics/consentAnalytics';
import type { IsoDate } from '../core/calendarDate';
import type { School } from '../core/school';
import type { PlannerStore } from '../storage/plannerStore';
import { AppFrame } from './AppFrame';
import { PlannerProvider } from './PlannerProvider';
import type { PlannerNavigator } from './PlannerProvider';
import { SchoolGuideView } from './SchoolGuideView';
import { AboutScreen, ReportScreen, ResultScreen, SchoolSearchScreen } from './screens';

// 마지막으로 그린 앱의 경로다. 자식 화면의 effect 가 부모 effect 보다 먼저 돌아 읽을 수 있도록
// 렌더 초기화와 이동 핸들러에서 바로 바꾼다.
let lastPath = '';

export function MemoryPlannerApp(props: {
  api: PlannerApi;
  store: PlannerStore;
  analytics: PlannerAnalytics;
  today?: IsoDate;
  initialPath?: string;
  guideSchool?: School;
  onNavigate?: (path: string) => void;
}): React.JSX.Element {
  const [path, setPath] = useState(() => {
    const initial = props.initialPath ?? '/';
    lastPath = initial;
    return initial;
  });
  const { onNavigate } = props;
  const navigator = useMemo<PlannerNavigator>(() => {
    const go = (next: string) => {
      lastPath = next;
      setPath(next);
      onNavigate?.(next);
    };
    return { push: go, replace: go };
  }, [onNavigate]);

  return (
    <PlannerProvider
      api={props.api}
      store={props.store}
      analytics={props.analytics}
      navigator={navigator}
      today={props.today}
    >
      <AppFrame path={path}>{screenForMemoryPath(path, props.guideSchool)}</AppFrame>
    </PlannerProvider>
  );
}

function screenForMemoryPath(path: string, guideSchool: School | undefined): React.JSX.Element {
  if (path === '/result') return <ResultScreen />;
  if (path === '/report') return <ReportScreen />;
  if (path === '/about') return <AboutScreen />;
  if (path.startsWith('/schools/')) {
    return guideSchool === undefined ? <div /> : <SchoolGuideView school={guideSchool} />;
  }
  return <SchoolSearchScreen />;
}

export function currentPath(): string {
  return lastPath;
}
