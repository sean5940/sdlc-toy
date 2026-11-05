// r3 인수 시험 공통 준비. 값은 context/TASK-0d.md 1절 공통 준비에서 옮겼다.
// 지난 반복 도움 파일(test/acceptance/acceptanceHelpers.tsx)을 import 하지 않는 독립 파일이다.
import { render, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, vi } from 'vitest';
import {
  ConsentGatedAnalytics,
  RecordingTransport,
  type AnalyticsTransport,
} from '../../../src/analytics/consentAnalytics';
import type { PlannerApi, ReportPayload } from '../../../src/api/plannerApi';
import { formatKoreanDateLabel, type IsoDate } from '../../../src/core/calendarDate';
import type { PlannerCalendar, ScheduleRow } from '../../../src/core/plannerCalendar';
import type { School } from '../../../src/core/school';
import { createMemoryPlannerStore, type ConsentChoice, type PlannerStore } from '../../../src/storage/plannerStore';
import { MemoryPlannerApp, currentPath } from '../../../src/ui/MemoryPlannerApp';
import {
  byUxKey,
  toyVentureGoR301CalculateButton,
  toyVentureGoR301LeaveDaysInput,
  toyVentureGoR302ReportLink,
  toyVentureGoR304DateCalendar,
  toyVentureGoR304ReasonWrongSchedule,
  toyVentureGoR304ReportSubmitButton,
} from '../../../src/ui/uxKeys';

export const today: IsoDate = '2027-05-01';

export const school: School = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: 'elementary',
};

// 주소와 GA4 요청에 새면 안 되는 탐지 문자열이다.
export const leakStrings = ['7010001', '예시초등학교'];

export function blank(d: IsoDate, loadedAt = '20270420090000'): ScheduleRow {
  return { date: d, category: null, eventName: null, grades: [null, null, null, null, null, null], loadedAt };
}

export const rowsA: ScheduleRow[] = [
  blank('2027-05-01'),
  blank('2027-05-02'),
  {
    date: '2027-05-03',
    category: '휴업일',
    eventName: '재량휴업일',
    grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'],
    loadedAt: '20270420090000',
  },
  {
    date: '2027-05-04',
    category: '휴업일',
    eventName: '학년 체험학습 휴업',
    grades: ['Y', 'Y', 'N', 'N', 'N', 'N'],
    loadedAt: '20270428101500',
  },
  blank('2027-05-05'),
  {
    date: '2027-05-06',
    category: '기타구분',
    eventName: '학교 행사',
    grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'],
    loadedAt: '20270420090000',
  },
  blank('2027-05-07'),
  blank('2027-05-08'),
  blank('2027-05-09'),
];

// 시험 자료 A. schoolClosures 는 05-04 를 담지만 분류는 이 칸이 아니라 scheduleRows 로 정한다.
export const calA: PlannerCalendar = {
  scheduleEnd: '2027-05-09',
  schoolClosures: ['2027-05-03', '2027-05-04'],
  holidays: ['2027-05-05'],
  scheduleRows: rowsA,
};

// 시험 자료 B. 05-04 행만 공휴일로 바뀐다.
export const calB: PlannerCalendar = {
  ...calA,
  schoolClosures: ['2027-05-03'],
  scheduleRows: rowsA.map((row) =>
    row.date === '2027-05-04' ? { ...row, category: '공휴일', grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'] } : row,
  ),
};

// 시험 자료 C. 05-03·05-04 행의 구분이 비고 학교 휴업일 목록도 빈다.
export const calC: PlannerCalendar = {
  ...calA,
  schoolClosures: [],
  scheduleRows: rowsA.map((row) =>
    row.date === '2027-05-03' || row.date === '2027-05-04' ? { ...row, category: null } : row,
  ),
};

// 시험 자료 D. 모든 행의 loadedAt 이 비어 있다.
export const calD: PlannerCalendar = {
  ...calA,
  scheduleRows: rowsA.map((row) => ({ ...row, loadedAt: null })),
};

export interface FakeApiCalls {
  searchSchools: string[];
  lookupSchool: string[];
  fetchCalendar: Array<[School, string]>;
  preregister: string[][];
  submitReport: ReportPayload[];
}

export interface FakeApi extends PlannerApi {
  calls: FakeApiCalls;
}

// 메서드마다 인자를 calls 에 쌓은 뒤 partial 에 같은 이름이 있으면 그 반환을 쓴다.
// 정하지 않으면 searchSchools 는 [school], fetchCalendar 는 calA, lookupSchool 은 null, 나머지는 바로 성공한다.
export function createFakeApi(partial: Partial<PlannerApi> = {}): FakeApi {
  const calls: FakeApiCalls = {
    searchSchools: [],
    lookupSchool: [],
    fetchCalendar: [],
    preregister: [],
    submitReport: [],
  };
  return {
    calls,
    searchSchools: (q) => {
      calls.searchSchools.push(q);
      return partial.searchSchools ? partial.searchSchools(q) : Promise.resolve([school]);
    },
    lookupSchool: (code) => {
      calls.lookupSchool.push(code);
      return partial.lookupSchool ? partial.lookupSchool(code) : Promise.resolve(null);
    },
    fetchCalendar: (s, from) => {
      calls.fetchCalendar.push([s, from]);
      return partial.fetchCalendar ? partial.fetchCalendar(s, from) : Promise.resolve(calA);
    },
    preregister: (email) => {
      calls.preregister.push([email]);
      return partial.preregister ? partial.preregister(email) : Promise.resolve();
    },
    submitReport: (report: ReportPayload) => {
      calls.submitReport.push(report);
      return partial.submitReport ? partial.submitReport(report) : Promise.resolve();
    },
  };
}

// 시험 계획 본문이 부르는 이름 fakeApi 도 같은 생성 함수다. 시험마다 fakeApi() 로 새 가짜를 만든다.
export const fakeApi = createFakeApi;

export function deferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: unknown) => void;
} {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

export interface MountOptions {
  api?: FakeApi;
  store?: PlannerStore;
  // 없으면 동의를 저장하지 않은 채(고르지 않음) 그린다.
  consent?: ConsentChoice;
  initialPath?: string;
  guideSchool?: School;
}

export interface Mounted {
  container: HTMLElement;
  user: ReturnType<typeof userEvent.setup>;
  store: PlannerStore;
  transport: RecordingTransport;
  createTransport: ReturnType<typeof vi.fn<() => AnalyticsTransport | null>>;
  analytics: ConsentGatedAnalytics;
  navigated: string[];
  api: FakeApi;
  initialPath: string;
  guideSchool?: School;
  unmount: () => void;
  rerender: () => void;
}

// submitDated 와 dateButton 이 인자 없이 가장 최근에 그린 화면을 찾도록 기억해 둔다.
let latest: Mounted | null = null;

function latestMounted(): Mounted {
  if (latest === null) throw new Error('mountApp 으로 화면을 먼저 그려야 한다');
  return latest;
}

export function mountApp(options: MountOptions = {}): Mounted {
  const api = options.api ?? createFakeApi();
  const store = options.store ?? createMemoryPlannerStore();
  if (options.consent) store.saveConsent(options.consent);
  const transport = new RecordingTransport();
  const createTransport = vi.fn<() => AnalyticsTransport | null>(() => transport);
  const analytics = new ConsentGatedAnalytics({
    store,
    createTransport,
    pageLocation: () => 'https://test.local' + currentPath(),
  });
  const navigated: string[] = [];
  const initialPath = options.initialPath ?? '/';
  const element = (
    <MemoryPlannerApp
      api={api}
      store={store}
      analytics={analytics}
      today={today}
      initialPath={initialPath}
      guideSchool={options.guideSchool}
      onNavigate={(path) => navigated.push(path)}
    />
  );
  const rendered = render(element);
  latest = {
    container: rendered.container,
    user: userEvent.setup(),
    store,
    transport,
    createTransport,
    analytics,
    navigated,
    api,
    initialPath,
    guideSchool: options.guideSchool,
    unmount: rendered.unmount,
    rerender: () => rendered.rerender(element),
  };
  return latest;
}

// 다시 들어오기. 같은 저장소에 새 가짜 API·새 transport·새 analytics 로 다시 그린다.
export function reenter(mounted: Mounted, options: MountOptions = {}): Mounted {
  mounted.unmount();
  return mountApp({
    store: mounted.store,
    initialPath: mounted.initialPath,
    guideSchool: mounted.guideSchool,
    ...options,
  });
}

export function expectPresent(container: HTMLElement, key: string): HTMLElement {
  const found = container.querySelector<HTMLElement>(byUxKey(key));
  expect(found, `${key} 요소가 있어야 한다`).not.toBeNull();
  return found as HTMLElement;
}

export function el(container: HTMLElement, key: string): HTMLElement | null {
  return container.querySelector<HTMLElement>(byUxKey(key));
}

export function all(container: HTMLElement, key: string): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(byUxKey(key)));
}

// 공백을 접어 비교하기 쉽게 만든다.
export function text(element: Element | null): string {
  return (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

// 학교를 저장한 채 연차를 넣고 계산해 결과 화면을 연다.
export async function openResult(
  leave: number,
  calendar: PlannerCalendar = calA,
  options: MountOptions = {},
): Promise<Mounted> {
  const store = options.store ?? createMemoryPlannerStore();
  store.saveSchool(school);
  const api = options.api ?? createFakeApi({ fetchCalendar: () => Promise.resolve(calendar) });
  const mounted = mountApp({ ...options, api, store, initialPath: '/' });
  await mounted.user.type(expectPresent(mounted.container, toyVentureGoR301LeaveDaysInput), String(leave));
  await mounted.user.click(expectPresent(mounted.container, toyVentureGoR301CalculateButton));
  await waitFor(() => expect(currentPath()).toBe('/result'));
  return mounted;
}

// 결과 화면을 연 뒤 신고 링크를 눌러 신고 화면을 연다.
export async function openReport(
  leave = 2,
  calendar: PlannerCalendar = calA,
  options: MountOptions = {},
): Promise<Mounted> {
  const mounted = await openResult(leave, calendar, options);
  await mounted.user.click(expectPresent(mounted.container, toyVentureGoR302ReportLink));
  await waitFor(() => expect(currentPath()).toBe('/report'));
  return mounted;
}

// 날짜 버튼에는 Key 가 없어서 달력 요소 안에서 버튼 이름(예: '2027년 5월 4일')으로 찾는다.
export function dateButton(d: IsoDate, container: HTMLElement = latestMounted().container): HTMLElement {
  const calendarElement = expectPresent(container, toyVentureGoR304DateCalendar);
  return within(calendarElement).getByRole('button', { name: formatKoreanDateLabel(d) });
}

// 날짜가 틀렸다는 사유를 고르고 날짜 버튼을 눌러 신고를 보낸다.
export async function submitDated(
  d: IsoDate = '2027-05-04',
  mounted: Mounted = latestMounted(),
): Promise<void> {
  await mounted.user.click(expectPresent(mounted.container, toyVentureGoR304ReasonWrongSchedule));
  await mounted.user.click(dateButton(d, mounted.container));
  await mounted.user.click(expectPresent(mounted.container, toyVentureGoR304ReportSubmitButton));
}

afterEach(() => {
  vi.restoreAllMocks();
  // 앞 시험의 화면이 다음 시험의 submitDated·dateButton 에 잡히지 않게 비운다.
  latest = null;
});
