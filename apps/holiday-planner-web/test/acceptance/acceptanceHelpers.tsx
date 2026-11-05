// 인수 테스트 공통 준비. 값은 context/TASK-0b.md 1절 공통 준비에서 옮겼다.
import { render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, vi } from 'vitest';
import {
  ConsentGatedAnalytics,
  RecordingTransport,
  type AnalyticsTransport,
} from '../../src/analytics/consentAnalytics';
import type { PlannerApi, ReportPayload } from '../../src/api/plannerApi';
import type { PlannerCalendar } from '../../src/core/plannerCalendar';
import type { School } from '../../src/core/school';
import { createMemoryPlannerStore, type ConsentChoice, type PlannerStore } from '../../src/storage/plannerStore';
import { MemoryPlannerApp, currentPath } from '../../src/ui/MemoryPlannerApp';
import { byUxKey, toyVentureGoR201CalculateButton, toyVentureGoR201LeaveDaysInput } from '../../src/ui/uxKeys';

export const today = '2027-05-01';

export const school: School = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: 'elementary',
};

export const emptySchool: School = {
  schoolCode: '7010004',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시중앙초등학교',
  level: 'elementary',
};

export const cal006: PlannerCalendar = {
  scheduleEnd: '2027-05-09',
  schoolClosures: ['2027-05-03', '2027-05-04'],
  holidays: ['2027-05-05'],
};

export const emptyCalendar: PlannerCalendar = {
  scheduleEnd: '2027-05-09',
  schoolClosures: [],
  holidays: [],
};

export const cal010: PlannerCalendar = {
  scheduleEnd: '2027-05-04',
  schoolClosures: ['2027-05-03', '2027-05-04'],
  holidays: ['2027-05-05'],
};

export const cal011: PlannerCalendar = {
  scheduleEnd: '2027-04-30',
  schoolClosures: [],
  holidays: ['2027-05-05'],
};

export const leakStrings = ['7010001', '예시초등학교'];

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
      return partial.searchSchools ? partial.searchSchools(q) : Promise.resolve([]);
    },
    lookupSchool: (code) => {
      calls.lookupSchool.push(code);
      return partial.lookupSchool ? partial.lookupSchool(code) : Promise.resolve(null);
    },
    fetchCalendar: (s, from) => {
      calls.fetchCalendar.push([s, from]);
      return partial.fetchCalendar ? partial.fetchCalendar(s, from) : Promise.resolve(cal006);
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
  consent?: ConsentChoice;
  initialPath?: string;
  guideSchool?: School;
  calendar?: PlannerCalendar;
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
  return {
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
}

// 같은 저장소에 새 api·새 transport·새 analytics 로 다시 그린다.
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

export function text(element: Element | null): string {
  return (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

export function attempt<T>(fn: () => T): T | { threw: string } {
  try {
    return fn();
  } catch (e) {
    return { threw: String(e) };
  }
}

export async function openResult(
  leave: number,
  calendar: PlannerCalendar = cal006,
  options: MountOptions = {},
): Promise<Mounted> {
  const store = options.store ?? createMemoryPlannerStore();
  store.saveSchool(school);
  const api = options.api ?? createFakeApi({ fetchCalendar: () => Promise.resolve(calendar) });
  const mounted = mountApp({ ...options, api, store, initialPath: '/' });
  const input = expectPresent(mounted.container, toyVentureGoR201LeaveDaysInput);
  await mounted.user.type(input, String(leave));
  const button = expectPresent(mounted.container, toyVentureGoR201CalculateButton);
  await mounted.user.click(button);
  await waitFor(() => expect(currentPath()).toBe('/result'));
  return mounted;
}

afterEach(() => {
  vi.restoreAllMocks();
});

export function spyFetch() {
  return vi.spyOn(globalThis, 'fetch');
}
