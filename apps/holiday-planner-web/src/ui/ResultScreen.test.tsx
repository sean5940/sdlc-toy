import { act, fireEvent, render } from '@testing-library/react';
import { StrictMode, useState } from 'react';
import type React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConsentGatedAnalytics } from '../analytics/consentAnalytics';
import type { PlannerApi } from '../api/plannerApi';
import type { PlannerCalendar } from '../core/plannerCalendar';
import type { School } from '../core/school';
import { createMemoryPlannerStore } from '../storage/plannerStore';
import { PlannerProvider, usePlanner } from './PlannerProvider';
import { ResultScreen } from './screens';
import {
  byUxKey,
  toyVentureGoR302AlertTitle,
  toyVentureGoR302BreakRange,
  toyVentureGoR302ClosureEmpty,
  toyVentureGoR302ClosureList,
  toyVentureGoR302DataDate,
  toyVentureGoR302DataDateUnknown,
  toyVentureGoR302LeaveDates,
  toyVentureGoR302LeaveUsed,
  toyVentureGoR302PartialList,
  toyVentureGoR302PricingOpenButton,
  toyVentureGoR302ReportLink,
  toyVentureGoR302SchoolNotice,
  toyVentureGoR302UnpublishedNote,
} from './uxKeys';

const school: School = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: 'elementary',
};

// 2027-05-01 은 토요일이다. 05-03·05-04 는 휴업일이고 05-05 는 공휴일이다.
const mayCalendar: PlannerCalendar = {
  scheduleEnd: '2027-05-09',
  schoolClosures: ['2027-05-03', '2027-05-04'],
  holidays: ['2027-05-05'],
};

function mount(calendar: PlannerCalendar, leaveDays: number) {
  const api: PlannerApi = {
    searchSchools: async () => [],
    lookupSchool: async () => null,
    fetchCalendar: async () => calendar,
    preregister: async () => {},
    submitReport: async () => {},
  };
  const paths: string[] = [];
  const store = createMemoryPlannerStore();
  const analytics = new ConsentGatedAnalytics({ store, createTransport: () => null });
  let calculate!: (school: School, leaveDays: number) => Promise<void>;
  function Probe(): null {
    calculate = usePlanner().calculate;
    return null;
  }
  const view = render(
    <PlannerProvider
      api={api}
      store={store}
      analytics={analytics}
      navigator={{ push: (path) => paths.push(path), replace: (path) => paths.push(path) }}
      today="2027-05-01"
    >
      <Probe />
      <ResultScreen />
    </PlannerProvider>,
  );
  const open = () => act(() => calculate(school, leaveDays));
  const cell = (date: string) => view.container.querySelector<HTMLElement>(`li[data-date="${date}"]`);
  const key = (uxKey: string) => view.container.querySelector(byUxKey(uxKey));
  return { container: view.container, paths, open, cell, key };
}

describe('ResultScreen 날짜 칸 띠', () => {
  it('연차 2일 결과를 열면 구간 앞뒤 하루씩 포함해 요일과 종류 글자가 칸마다 보인다', async () => {
    const { open, cell } = mount(mayCalendar, 2);
    await open();

    expect(cell('2027-04-30')?.textContent).toContain('수업');
    expect(cell('2027-05-01')?.textContent).toContain('주말');
    expect(cell('2027-05-05')?.textContent).toContain('공휴일');
    expect(cell('2027-05-06')?.textContent).toContain('수업');
    expect(cell('2027-04-29')).toBeNull();
    expect(cell('2027-05-07')).toBeNull();
  });

  it('연차를 쓰는 휴업일 칸에는 연차 글자가 있고 휴업 글자는 없다', async () => {
    const { open, cell } = mount(mayCalendar, 2);
    await open();

    expect(cell('2027-05-03')?.textContent).toContain('연차');
    expect(cell('2027-05-03')?.textContent).not.toContain('휴업');
  });

  it('일요일과 공휴일의 날 숫자만 빨간색 글자 클래스를 갖는다', async () => {
    const { open, cell } = mount(mayCalendar, 2);
    await open();

    const dayNumber = (date: string) => cell(date)?.querySelectorAll('span')[1];
    expect(dayNumber('2027-05-02')?.className).toContain('text-destructive');
    expect(dayNumber('2027-05-05')?.className).toContain('text-destructive');
    expect(dayNumber('2027-05-01')?.className).not.toContain('text-destructive');
  });

  it('추천 구간 안 칸에만 막대가 있고 첫 칸 아래에 함께 쉬는 일수가 보인다', async () => {
    const { open, cell } = mount(mayCalendar, 2);
    await open();

    const bar = (date: string) => cell(date)?.querySelector('span[aria-hidden="true"]')?.className ?? '';
    expect(bar('2027-05-03')).toContain('bg-primary');
    expect(bar('2027-04-30')).not.toContain('bg-primary');
    expect(cell('2027-05-01')?.textContent).toContain('함께 쉬는 5일');
    expect(cell('2027-05-02')?.textContent).not.toContain('함께 쉬는');
  });

  it('구간이 아홉 칸을 넘으면 띠 상자만 가로로 스크롤되고 칸은 줄지 않는다', async () => {
    const longClosures = [10, 11, 12, 13, 14, 17, 18, 19, 20, 21].map((d) => `2027-05-${d}`);
    const { open, container } = mount({ scheduleEnd: '2027-05-31', schoolClosures: longClosures, holidays: [] }, 10);
    await open();

    const strip = container.querySelector<HTMLElement>('[role="region"]');
    const cells = container.querySelectorAll('li[data-date]');
    expect(cells.length).toBeGreaterThan(9);
    expect(strip?.className).toContain('overflow-x-auto');
    expect(strip?.className).toContain('min-w-0');
    expect(strip?.closest('.max-w-2xl')?.className).toContain('min-w-0');
    expect(cells[0]?.className).toContain('shrink-0');
  });
});

// mayCalendar 와 같은 날짜에 학사일정 행을 붙였다. 05-03 은 전 학년이 쉬고 05-04 는 1·2학년만 쉰다.
const rowCalendar: PlannerCalendar = {
  ...mayCalendar,
  scheduleRows: [
    { date: '2027-05-03', category: '휴업일', eventName: '재량휴업일', grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'], loadedAt: null },
    { date: '2027-05-04', category: '휴업일', eventName: '학년 체험학습 휴업', grades: ['Y', 'Y', 'N', 'N', 'N', 'N'], loadedAt: null },
  ],
};

describe('ResultScreen 날짜 칸 띠의 날짜 종류', () => {
  it('연차 0일 결과에서 전 학년이 쉬는 휴업일 칸은 휴업 글자와 빨간 숫자를 갖는다', async () => {
    const { open, cell } = mount(rowCalendar, 0);
    await open();

    expect(cell('2027-05-03')?.textContent).toContain('휴업');
    expect(cell('2027-05-03')?.querySelectorAll('span')[1]?.className).toContain('text-destructive');
  });

  it('일부 학년만 쉬는 날 칸은 점선 테두리와 일부 학년 글자를 갖고 숫자는 빨갛지 않다', async () => {
    const { open, cell } = mount(rowCalendar, 2);
    await open();

    const partial = cell('2027-05-04');
    expect(partial?.textContent).toContain('일부 학년');
    expect(partial?.className).toContain('border-dashed');
    expect(partial?.querySelectorAll('span')[1]?.className).not.toContain('text-destructive');
  });
});

describe('ResultScreen 자료 날짜 도장', () => {
  it('적재 시각이 있는 자료는 자료 날짜 도장과 공지 확인 안내를 보이고 확인 못 함 도장은 없다', async () => {
    const loaded: PlannerCalendar = {
      ...rowCalendar,
      scheduleRows: rowCalendar.scheduleRows?.map((row) => ({ ...row, loadedAt: '20270428101500' })),
    };
    const { open, key } = mount(loaded, 2);
    await open();

    expect(key(toyVentureGoR302DataDate)?.textContent).toBe('NEIS 자료 2027-04-28 기준');
    expect(key(toyVentureGoR302SchoolNotice)?.textContent).toBe('학교 공지로 날짜를 확인하세요');
    expect(key(toyVentureGoR302DataDateUnknown)).toBeNull();
  });

  it('적재 시각을 모르는 자료는 확인 못 함 도장만 보이고 화면에 NEIS 자료 글자가 없다', async () => {
    const { open, key, container } = mount(rowCalendar, 2);
    await open();

    expect(key(toyVentureGoR302DataDateUnknown)?.textContent).toBe('자료 날짜를 확인하지 못했어요');
    expect(key(toyVentureGoR302DataDate)).toBeNull();
    expect(container.textContent).not.toContain('NEIS 자료');
  });
});

describe('ResultScreen 날짜 칸 띠의 달 표시', () => {
  const monthCaption = (container: HTMLElement) =>
    container.querySelector('[role="region"]')?.previousElementSibling?.textContent;

  it('띠의 칸이 모두 한 달 안에 있으면 띠 위에 그 달 하나만 보인다', async () => {
    // 2027-05-14 는 금요일이라 05-14 ~ 05-16 이 가장 긴 연휴이고 띠는 05-13 ~ 05-17 이다.
    const { open, container } = mount({ scheduleEnd: '2027-05-31', schoolClosures: [], holidays: ['2027-05-14'] }, 0);
    await open();

    expect(monthCaption(container)).toBe('2027년 5월');
  });

  it('띠의 칸이 두 달에 걸치면 띠 위에 처음 달과 끝 달이 이어서 보인다', async () => {
    const { open, container } = mount(mayCalendar, 2);
    await open();

    expect(monthCaption(container)).toBe('2027년 4월 ~ 2027년 5월');
  });
});

describe('ResultScreen 빈 결과와 미공개 표시', () => {
  it('학사일정이 비어 연휴가 없으면 구간·띠·연차 줄·두 목록은 없고 자료 날짜 도장·공지·신고·알림 칸은 남는다', async () => {
    const { open, key, container } = mount({ scheduleEnd: null, schoolClosures: [], holidays: [] }, 2);
    await open();

    expect(key(toyVentureGoR302BreakRange)).toBeNull();
    expect(key(toyVentureGoR302LeaveDates)).toBeNull();
    expect(key(toyVentureGoR302LeaveUsed)).toBeNull();
    expect(key(toyVentureGoR302UnpublishedNote)).toBeNull();
    expect(container.querySelector('li[data-date]')).toBeNull();
    expect(key(toyVentureGoR302ClosureList)).toBeNull();
    expect(key(toyVentureGoR302PartialList)).toBeNull();
    expect(key(toyVentureGoR302ClosureEmpty)).toBeNull();
    expect(key(toyVentureGoR302DataDateUnknown)).not.toBeNull();
    expect(key(toyVentureGoR302SchoolNotice)).not.toBeNull();
    expect(key(toyVentureGoR302ReportLink)).not.toBeNull();
    expect(key(toyVentureGoR302AlertTitle)).not.toBeNull();
    expect(key(toyVentureGoR302PricingOpenButton)).not.toBeNull();
  });

  it('연차 0일 결과에서는 날짜 목록 대신 연차 없이 쉬는 구간이라는 안내가 보인다', async () => {
    const { open, key } = mount(mayCalendar, 0);
    await open();

    expect(key(toyVentureGoR302LeaveDates)?.textContent).toBe('연차 없이 쉬는 구간이에요');
    expect(key(toyVentureGoR302LeaveUsed)?.textContent).toBe('연차 0일 사용');
  });
});

function mountWithSpy(calendar: PlannerCalendar, strict = false) {
  const api: PlannerApi = {
    searchSchools: async () => [],
    lookupSchool: async () => null,
    fetchCalendar: async () => calendar,
    preregister: async () => {},
    submitReport: async () => {},
  };
  const paths: string[] = [];
  const store = createMemoryPlannerStore();
  const analytics = new ConsentGatedAnalytics({ store, createTransport: () => null });
  const logEvent = vi.spyOn(analytics, 'logEvent');
  let calculate!: (school: School, leaveDays: number) => Promise<void>;
  let setShown!: (shown: boolean) => void;
  function Host(): React.JSX.Element | null {
    calculate = usePlanner().calculate;
    const [shown, set] = useState(true);
    setShown = set;
    return shown ? <ResultScreen /> : null;
  }
  const tree = (
    <PlannerProvider
      api={api}
      store={store}
      analytics={analytics}
      navigator={{ push: (path) => paths.push(path), replace: (path) => paths.push(path) }}
      today="2027-05-01"
    >
      <Host />
    </PlannerProvider>
  );
  const view = render(strict ? <StrictMode>{tree}</StrictMode> : tree);
  const open = (leaveDays: number) => act(() => calculate(school, leaveDays));
  const toggle = (shown: boolean) => act(() => setShown(shown));
  const sent = (name: string) => logEvent.mock.calls.filter(([n]) => n === name);
  return { container: view.container, paths, open, toggle, sent };
}

describe('ResultScreen 분석 이벤트', () => {
  it('같은 계산 결과 화면을 닫았다 다시 열어도 계산 이벤트는 한 번이다', async () => {
    const { open, toggle, sent } = mountWithSpy(mayCalendar);
    await open(2);
    expect(sent('plan_calculated')).toHaveLength(1);

    toggle(false);
    toggle(true);

    expect(sent('plan_calculated')).toHaveLength(1);
  });

  it('다시 계산해 새 결과가 나오면 계산 이벤트를 한 번 더 보낸다', async () => {
    const { open, sent } = mountWithSpy(mayCalendar);
    await open(2);
    await open(3);

    expect(sent('plan_calculated')).toHaveLength(2);
  });

  it('엄격 모드가 효과를 두 번 돌려도 계산 이벤트는 한 번이다', async () => {
    const { open, sent } = mountWithSpy(mayCalendar, true);
    await open(2);

    expect(sent('plan_calculated')).toHaveLength(1);
  });

  it('계산 이벤트는 지역 코드와 학교급과 연차 일수와 가장 긴 연휴 일수에 새 칸 셋을 더한 일곱 개만 싣는다', async () => {
    const { open, sent } = mountWithSpy(mayCalendar);
    await open(2);

    // 학사일정 행이 없는 달력이라 휴업일 둘은 closure 이고 자료 날짜는 모른다.
    const params = sent('plan_calculated')[0]?.[1];
    expect(params).toEqual({
      region_code: 'B10',
      school_level: 'elementary',
      leave_days: 2,
      max_streak_days: 5,
      closure_days: 2,
      partial_grade_days: 0,
      data_load_date: 'unknown',
    });
    expect(Object.keys(params ?? {})).toHaveLength(7);
    expect(JSON.stringify(params)).not.toContain('7010001');
    expect(JSON.stringify(params)).not.toContain('예시초등학교');
  });

  it('학사일정 행이 있으면 휴업일 수와 일부 학년 날 수와 가장 늦은 적재 날짜를 싣는다', async () => {
    const { open, sent } = mountWithSpy({
      scheduleEnd: '2027-05-09',
      schoolClosures: [],
      holidays: ['2027-05-05'],
      scheduleRows: [
        { date: '2027-05-03', eventName: '재량휴업일', category: '휴업일', grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'], loadedAt: '20270427120000' },
        { date: '2027-05-04', eventName: '학년 체험학습 휴업', category: '휴업일', grades: ['Y', 'Y', 'N', 'N', 'N', 'N'], loadedAt: '20270428090000' },
      ],
    });
    await open(2);

    expect(sent('plan_calculated')[0]?.[1]).toMatchObject({
      closure_days: 1,
      partial_grade_days: 1,
      data_load_date: '2027-04-28',
    });
  });

  it('학사일정이 비어 연휴가 없으면 가장 긴 연휴 일수는 0으로 보낸다', async () => {
    const { open, sent } = mountWithSpy({ scheduleEnd: null, schoolClosures: [], holidays: [] });
    await open(2);

    expect(sent('plan_calculated')[0]?.[1]).toMatchObject({ max_streak_days: 0 });
  });

  it('학사일정 오류 신고 링크를 누르면 클릭 이벤트를 한 번 보내고 신고 화면으로 이동한다', async () => {
    const { open, container, sent, paths } = mountWithSpy(mayCalendar);
    await open(2);

    fireEvent.click(container.querySelector(byUxKey(toyVentureGoR302ReportLink))!);

    expect(sent('schedule_report_click')).toHaveLength(1);
    expect(paths[paths.length - 1]).toBe('/report');
  });
});

describe('ResultScreen 결과 없이 열었을 때', () => {
  it('계산한 결과가 없으면 첫 화면으로 돌려보내고 본문은 그리지 않는다', () => {
    const { paths, container } = mount(mayCalendar, 2);

    expect(paths[paths.length - 1]).toBe('/');
    expect(container.querySelector('h1')).toBeNull();
  });
});
