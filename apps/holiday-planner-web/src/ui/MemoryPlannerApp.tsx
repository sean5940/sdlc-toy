// 스텁: 빈 div 를 그리고 경로는 빈 문자열이다.
import type React from 'react';
import type { PlannerApi } from '../api/plannerApi';
import type { PlannerAnalytics } from '../analytics/consentAnalytics';
import type { IsoDate } from '../core/calendarDate';
import type { School } from '../core/school';
import type { PlannerStore } from '../storage/plannerStore';

export function MemoryPlannerApp(props: {
  api: PlannerApi;
  store: PlannerStore;
  analytics: PlannerAnalytics;
  today?: IsoDate;
  initialPath?: string;
  guideSchool?: School;
  onNavigate?: (path: string) => void;
}): React.JSX.Element {
  return <div />;
}

export function currentPath(): string {
  return '';
}
