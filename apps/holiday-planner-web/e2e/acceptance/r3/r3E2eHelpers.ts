// r3 브라우저 인수 시험 공통 준비. 값은 context/TASK-0d.md 1절 공통 준비(integration, 웹)에서 옮겼다.
// 지난 반복 도움 파일(e2e/acceptance/e2eHelpers.ts)을 import 하지 않는 독립 파일이다.
// 위젯 층의 r3Helpers.tsx 는 tsx 라 가져올 수 없어 같은 값을 플레인 객체로 복사해 둔다.
import { expect, type BrowserContext, type Page, type Route } from '@playwright/test';

export const fixedTime = '2027-05-01T09:00:00+09:00';

export const school = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: 'elementary',
};

function blankRow(date: string) {
  return {
    date,
    category: null,
    eventName: null,
    grades: [null, null, null, null, null, null],
    loadedAt: '20270420090000',
  };
}

// 시험 자료 A. JSON 키는 ADR-0007 6절 PlannerCalendar·ScheduleRow 와 같다.
export const calA = {
  scheduleEnd: '2027-05-09',
  schoolClosures: ['2027-05-03', '2027-05-04'],
  holidays: ['2027-05-05'],
  scheduleRows: [
    blankRow('2027-05-01'),
    blankRow('2027-05-02'),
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
    blankRow('2027-05-05'),
    {
      date: '2027-05-06',
      category: '기타구분',
      eventName: '학교 행사',
      grades: ['Y', 'Y', 'Y', 'Y', 'Y', 'Y'],
      loadedAt: '20270420090000',
    },
    blankRow('2027-05-07'),
    blankRow('2027-05-08'),
    blankRow('2027-05-09'),
  ],
};

export interface ApiRequest {
  method: string;
  path: string;
  body: string | null;
}

export interface Ga4Entry {
  url: string;
  postData: string | null;
}

export function ux(id: string): string {
  return `[data-ux-key="ux.toy_venture_go_r3.${id}"]`;
}

// /api/** 요청을 가로채 정해진 응답을 주고 받은 요청을 쌓는다. options.calendar 로 계산 응답을 바꾼다.
export async function installApiLog(
  context: BrowserContext,
  options: { calendar?: object } = {},
): Promise<ApiRequest[]> {
  const log: ApiRequest[] = [];
  const calendar = options.calendar ?? calA;
  await context.route('**/api/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    log.push({ method: request.method(), path, body: request.postData() });
    if (path.endsWith('/api/schools/search')) {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([school]) });
    } else if (path.endsWith('/api/calendar')) {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(calendar) });
    } else if (path.endsWith('/api/preregistrations')) {
      await route.fulfill({ status: 201, body: '' });
    } else if (path.endsWith('/api/reports')) {
      await route.fulfill({ status: 201, contentType: 'application/json', body: '{}' });
    } else {
      await route.fulfill({ status: 404, body: '' });
    }
  });
  return log;
}

// GA4 호스트로 가는 요청을 쌓는다. gtag.js 는 그대로 보내고 수집 요청은 204 로 끝낸다.
export async function installGa4Log(context: BrowserContext): Promise<Ga4Entry[]> {
  const log: Ga4Entry[] = [];
  const handler = async (route: Route) => {
    const request = route.request();
    log.push({ url: request.url(), postData: request.postData() });
    if (new URL(request.url()).pathname.includes('/collect')) {
      await route.fulfill({ status: 204, body: '' });
    } else {
      await route.continue();
    }
  };
  await context.route('**googletagmanager.com/**', handler);
  await context.route('**google-analytics.com/**', handler);
  await context.route('**analytics.google.com/**', handler);
  return log;
}

// 한 수집 요청이 이벤트 여럿을 묶을 수 있어 URL 쿼리와 본문 줄마다 en= 값을 모은다.
export function eventNames(log: Ga4Entry[]): string[] {
  const names: string[] = [];
  for (const entry of log) {
    const fromUrl = new URL(entry.url).searchParams.get('en');
    if (fromUrl) names.push(fromUrl);
    for (const line of (entry.postData ?? '').split('\n')) {
      const fromBody = new URLSearchParams(line).get('en');
      if (fromBody) names.push(fromBody);
    }
  }
  return names;
}

export function countEvents(log: Ga4Entry[], name: string): number {
  return eventNames(log).filter((n) => n === name).length;
}

export interface Prepared {
  apiLog: ApiRequest[];
  ga4Log: Ga4Entry[];
}

// 시계를 고정하고 /api/** 와 GA4 요청을 가로챈다. 페이지를 열기 전에 부른다.
export async function prepare(context: BrowserContext): Promise<Prepared> {
  await context.clock.setFixedTime(fixedTime);
  const apiLog = await installApiLog(context);
  const ga4Log = await installGa4Log(context);
  return { apiLog, ga4Log };
}

function pathOf(page: Page): string {
  const path = new URL(page.url()).pathname;
  return path.length > 1 ? path.replace(/\/$/, '') : path;
}

export async function expectPath(page: Page, path: string): Promise<void> {
  await expect.poll(() => pathOf(page)).toBe(path);
}

// 학교를 찾아 고르고 연차를 넣어 계산한 뒤 결과 화면까지 간다. 페이지는 '/' 에서 시작해야 한다.
export async function e2eCalculate(page: Page, leave = 2): Promise<void> {
  await page.locator(ux('01.school_search_input')).fill('예시');
  await page.locator(ux('01.school_search_button')).click();
  await expect(page.locator(ux('01.school_pick_button')).first()).toBeVisible();
  await page.locator(ux('01.school_pick_button')).first().click();
  await expect(page.locator(ux('01.selected_school_label'))).toContainText(school.name);
  await page.locator(ux('01.leave_days_input')).fill(String(leave));
  await page.locator(ux('01.calculate_button')).click();
  await expectPath(page, '/result');
}
