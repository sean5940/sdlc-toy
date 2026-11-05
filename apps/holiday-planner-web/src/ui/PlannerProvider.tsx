'use client';

import { createContext, useContext, useMemo, useState } from 'react';
import type React from 'react';
import type { PlannerApi } from '../api/plannerApi';
import type { PlannerAnalytics } from '../analytics/consentAnalytics';
import { planBreak } from '../core/breakPlanner';
import type { BreakPlan } from '../core/breakPlanner';
import { todayInSeoul } from '../core/calendarDate';
import type { IsoDate } from '../core/calendarDate';
import type { PlannerCalendar } from '../core/plannerCalendar';
import { classifySchedule } from '../core/scheduleClassifier';
import type { ScheduleView } from '../core/scheduleClassifier';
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
  view: ScheduleView;
}

export interface PlannerProviderProps {
  api: PlannerApi;
  store: PlannerStore;
  analytics: PlannerAnalytics;
  navigator: PlannerNavigator;
  today?: IsoDate;
  children: React.ReactNode;
}

interface PlannerContextValue {
  api: PlannerApi;
  store: PlannerStore;
  analytics: PlannerAnalytics;
  navigator: PlannerNavigator;
  today: IsoDate;
  result: PlanResult | null;
  calculate(school: School, leaveDays: number): Promise<void>;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

// 계산 결과마다 다른 값이면 된다. 이벤트를 한 번만 보내는 열쇠로 쓴다.
let resultCounter = 0;
function nextResultId(): string {
  resultCounter += 1;
  return `result-${resultCounter}`;
}

export function PlannerProvider(props: PlannerProviderProps): React.JSX.Element {
  const { api, store, analytics, navigator } = props;
  // 날짜는 열 때 한 번만 정한다. 자정을 넘겨 열어 둔 탭은 어제 날짜로 계산한다.
  const [today] = useState<IsoDate>(() => props.today ?? todayInSeoul());
  const [result, setResult] = useState<PlanResult | null>(null);

  const value = useMemo<PlannerContextValue>(
    () => ({
      api,
      store,
      analytics,
      navigator,
      today,
      result,
      // 앞 단계가 던지면 저장·결과·이동은 하지 않고 던진 예외를 그대로 올린다.
      async calculate(school, leaveDays) {
        const calendar = await api.fetchCalendar(school, today);
        const view = classifySchedule({ today, calendar, level: school.level });
        // 연휴 계산 입력은 아직 응답의 세 칸에서 만든다. 분류를 구현하는 task 가 planInputOf 로 바꾼다.
        const plan = planBreak({
          today,
          scheduleEnd: calendar.scheduleEnd,
          holidays: calendar.holidays,
          schoolClosures: calendar.schoolClosures,
          leaveDays,
        });
        store.saveSchool(school);
        setResult({ id: nextResultId(), school, leaveDays, calendar, today, plan, view });
        navigator.push('/result');
      },
    }),
    [api, store, analytics, navigator, today, result],
  );

  return <PlannerContext.Provider value={value}>{props.children}</PlannerContext.Provider>;
}

export function usePlanner(): PlannerContextValue {
  const value = useContext(PlannerContext);
  if (value === null) throw new Error('usePlanner 는 PlannerProvider 안에서만 쓴다');
  return value;
}
