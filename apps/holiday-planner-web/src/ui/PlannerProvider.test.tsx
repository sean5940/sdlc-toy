import { act, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlannerOffline } from '../api/plannerApi';
import type { PlannerApi } from '../api/plannerApi';
import type { PlannerAnalytics } from '../analytics/consentAnalytics';
import type { PlannerCalendar } from '../core/plannerCalendar';
import type { School } from '../core/school';
import { createMemoryPlannerStore } from '../storage/plannerStore';
import { PlannerProvider, usePlanner } from './PlannerProvider';

const school: School = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: 'elementary',
};

const calendar: PlannerCalendar = {
  scheduleEnd: '2027-05-10',
  schoolClosures: ['2027-05-04'],
  holidays: ['2027-05-05'],
};

const analytics: PlannerAnalytics = {
  logEvent: () => {},
  consent: null,
  setConsent: () => {},
  subscribe: () => () => {},
};

type Planner = ReturnType<typeof usePlanner>;

// 호출 순서를 log 에 쌓는 가짜 협력자로 Provider 를 그리고 usePlanner 값을 돌려준다.
function mount(fetchCalendar: PlannerApi['fetchCalendar']) {
  const log: string[] = [];
  const api: PlannerApi = {
    searchSchools: async () => [],
    lookupSchool: async () => null,
    fetchCalendar: async (target, from) => {
      log.push(`fetchCalendar:${target.schoolCode}:${from}`);
      return fetchCalendar(target, from);
    },
    preregister: async () => {},
    submitReport: async () => {},
  };
  const memory = createMemoryPlannerStore();
  const store = {
    ...memory,
    saveSchool: (target: School) => {
      log.push(`saveSchool:${target.schoolCode}`);
      memory.saveSchool(target);
    },
  };
  const navigator = {
    push: (path: string) => log.push(`push:${path}`),
    replace: (path: string) => log.push(`replace:${path}`),
  };
  const planner: { current: Planner | null } = { current: null };
  function Probe() {
    planner.current = usePlanner();
    return null;
  }
  render(
    <PlannerProvider api={api} store={store} analytics={analytics} navigator={navigator} today="2027-05-01">
      <Probe />
    </PlannerProvider>,
  );
  return { log, planner: () => planner.current as Planner };
}

describe('PlannerProvider.calculate', () => {
  it('학교와 쉬는 날을 넘기면 달력을 받고 학교를 저장한 뒤 결과 화면으로 이동한다', async () => {
    const { log, planner } = mount(async () => calendar);

    await act(async () => {
      await planner().calculate(school, 2);
    });

    expect(log).toEqual(['fetchCalendar:7010001:2027-05-01', 'saveSchool:7010001', 'push:/result']);
    expect(planner().result?.calendar).toEqual(calendar);
  });

  it('달력을 받다가 연결이 끊기면 저장도 이동도 없이 같은 예외가 올라온다', async () => {
    const offline = new PlannerOffline();
    const { log, planner } = mount(async () => {
      throw offline;
    });

    let thrown: unknown;
    await act(async () => {
      thrown = await planner()
        .calculate(school, 2)
        .catch((e: unknown) => e);
    });

    expect(thrown).toBe(offline);
    expect(log).toEqual(['fetchCalendar:7010001:2027-05-01']);
    expect(planner().result).toBeNull();
  });

  it('같은 입력으로 두 번 계산하면 결과마다 다른 id 가 붙는다', async () => {
    const { planner } = mount(async () => calendar);

    await act(async () => {
      await planner().calculate(school, 2);
    });
    const first = planner().result?.id;
    await act(async () => {
      await planner().calculate(school, 2);
    });

    expect(planner().result?.id).not.toBe(first);
  });

  it('scheduleRows 로 일부 학년 날이 정해진 달력은 그날을 휴업으로 세지 않고 추천 구간을 계산한다', async () => {
    // 응답의 schoolClosures 는 05-04 를 담지만 05-04 행은 1·2학년만 쉰다.
    const rowCalendar: PlannerCalendar = {
      scheduleEnd: '2027-05-09',
      schoolClosures: ['2027-05-03', '2027-05-04'],
      holidays: ['2027-05-05'],
      scheduleRows: [
        { date: '2027-05-03', category: '휴업일', eventName: '재량휴업일', grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'], loadedAt: null },
        { date: '2027-05-04', category: '휴업일', eventName: '학년 체험학습 휴업', grades: ['Y', 'Y', 'N', 'N', 'N', 'N'], loadedAt: null },
      ],
    };
    const { planner } = mount(async () => rowCalendar);

    await act(async () => {
      await planner().calculate(school, 2);
    });

    expect(planner().result?.plan).toEqual({
      start: '2027-05-01',
      end: '2027-05-03',
      days: 3,
      leaveDates: ['2027-05-03'],
    });
    expect(planner().result?.view.partialDates).toEqual(['2027-05-04']);
  });
});
