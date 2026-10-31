// 브라우저 인수 테스트 공통 준비. 값은 context/TASK-0b.md 1절 공통 준비(integration)에서 옮겼다.
import { expect, type BrowserContext, type Page, type Route } from '@playwright/test';

export const serviceName = '가족 연휴 계산기';
export const fixedTime = '2027-05-01T09:00:00+09:00';
export const leakStrings = ['7010001', '예시초등학교'];
export const signupEmail = 'parent@example.com';

export const school = {
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: 'elementary',
};

export const cal006 = {
  scheduleEnd: '2027-05-09',
  schoolClosures: ['2027-05-03', '2027-05-04'],
  holidays: ['2027-05-05'],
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
  return `[data-ux-key="ux.toy_venture_go_r2.${id}"]`;
}

// /api/** 요청을 가로채 정해진 응답을 주고 받은 요청을 쌓는다.
export async function installApiRoutes(context: BrowserContext): Promise<ApiRequest[]> {
  const log: ApiRequest[] = [];
  await context.route('**/api/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    log.push({ method: request.method(), path, body: request.postData() });
    if (path.endsWith('/api/schools/search')) {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([school]) });
    } else if (path.endsWith('/api/calendar')) {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(cal006) });
    } else if (path.endsWith('/api/preregistrations')) {
      await route.fulfill({ status: 201, body: '' });
    } else if (path.endsWith('/api/reports')) {
      await route.fulfill({ status: 204, body: '' });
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
  const apiLog = await installApiRoutes(context);
  const ga4Log = await installGa4Log(context);
  return { apiLog, ga4Log };
}

export function pathOf(page: Page): string {
  const path = new URL(page.url()).pathname;
  return path.length > 1 ? path.replace(/\/$/, '') : path;
}

export async function expectPath(page: Page, path: string): Promise<void> {
  await expect.poll(() => pathOf(page)).toBe(path);
}

export async function searchAndPick(page: Page): Promise<void> {
  await page.locator(ux('01.school_search_input')).fill('예시');
  await page.locator(ux('01.school_search_button')).click();
  await expect(page.locator(ux('01.school_pick_button')).first()).toBeVisible();
  await page.locator(ux('01.school_pick_button')).first().click();
  await expect(page.locator(ux('01.selected_school_label'))).toContainText(school.name);
}

export async function calculate(page: Page, leave: number): Promise<void> {
  await page.locator(ux('01.leave_days_input')).fill(String(leave));
  await page.locator(ux('01.calculate_button')).click();
  await expectPath(page, '/result');
  await expect(page.locator(ux('02.break_range'))).toBeVisible();
}

export async function openPricing(page: Page): Promise<void> {
  await page.locator(ux('02.pricing_open_button')).click();
  await expect(page.locator(ux('03.pricing_title'))).toBeVisible();
}

export async function signup(page: Page): Promise<void> {
  await page.locator(ux('03.purchase_button')).click();
  await page.locator(ux('03.privacy_checkbox')).click();
  await page.locator(ux('03.email_input')).fill(signupEmail);
  await page.locator(ux('03.signup_button')).click();
  await expect(page.locator(ux('03.signup_done'))).toBeVisible();
}

// 처음 받은 HTML 에서 data-ux-key 요소의 글자를 뽑는다. 스크립트를 돌리지 않으므로 정규식으로 읽는다.
export function elementTexts(html: string, id: string): string[] {
  const key = `ux.toy_venture_go_r2.${id}`.replace(/\./g, '\\.');
  const pattern = new RegExp(`<([a-zA-Z0-9]+)[^>]*data-ux-key="${key}"[^>]*>([\\s\\S]*?)</\\1>`, 'g');
  const texts: string[] = [];
  for (const match of html.matchAll(pattern)) {
    texts.push(match[2].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim());
  }
  return texts;
}
