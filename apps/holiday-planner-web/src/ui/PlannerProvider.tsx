// 스텁: PlannerProvider 는 children 만 그리고 usePlanner 는 기본값을 돌려준다.
import type React from 'react';
import type { PlannerApi } from '../api/plannerApi';
import type { PlannerAnalytics } from '../analytics/consentAnalytics';
import type { BreakPlan } from '../core/breakPlanner';
import type { IsoDate } from '../core/calendarDate';
import type { PlannerCalendar } from '../core/plannerCalendar';
import type { School } from '../core/school';
import type { PlannerStore } from '../storage/plannerStore';

export interface PlannerNavigator {
  push(path: string): void;
  replace(path: string): void;
}

export interface PlanResult {
  id: string;
  school: School;
  leaveDays: number;
  calendar: PlannerCalendar;
  today: IsoDate;
  plan: BreakPlan | null;
}

export interface PlannerProviderProps {
  api: PlannerApi;
  store: PlannerStore;
  analytics: PlannerAnalytics;
  navigator: PlannerNavigator;
  today?: IsoDate;
  children: React.ReactNode;
}

export function PlannerProvider(props: PlannerProviderProps): React.JSX.Element {
  return <>{props.children}</>;
}

export function usePlanner(): {
  api: PlannerApi;
  store: PlannerStore;
  analytics: PlannerAnalytics;
  navigator: PlannerNavigator;
  today: IsoDate;
  result: PlanResult | null;
  calculate(school: School, leaveDays: number): Promise<void>;
} {
  return {
    api: {
      searchSchools: async () => [],
      lookupSchool: async () => null,
      fetchCalendar: async () => ({ scheduleEnd: null, schoolClosures: [], holidays: [] }),
      preregister: async () => {},
      submitReport: async () => {},
    },
    store: {
      loadSchool: () => null,
      saveSchool: () => {},
      loadConsent: () => null,
      saveConsent: () => {},
    },
    analytics: {
      logEvent: () => {},
      consent: null,
      setConsent: () => {},
      subscribe: () => () => {},
    },
    navigator: { push: () => {}, replace: () => {} },
    today: '',
    result: null,
    calculate: async () => {},
  };
}
