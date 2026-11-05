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

// GA4 요청에 나오면 안 되는 학교 정보와 사전 등록 이메일.
export const leakStrings = [school.schoolCode, school.name];
export const signupEmail = 'parent@example.com';

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

// 요청 URL·본문과 각각의 디코딩 값에서 탐지 문자열이 나온 횟수를 센다.
export function countLeaks(log: Ga4Entry[], needles: string[]): number {
  let count = 0;
  for (const entry of log) {
    const haystacks = [entry.url, safeDecode(entry.url), entry.postData ?? '', safeDecode(entry.postData ?? '')];
    for (const needle of needles) {
      for (const haystack of haystacks) {
        count += haystack.split(needle).length - 1;
      }
    }
  }
  return count;
}

// 요청마다 URL 쿼리와 본문 줄을 따로 떼어 디코딩한 글자 조각. 이벤트 하나의 매개변수가 한 조각에 모인다.
// gtag.js 는 본문 마지막 줄 끝을 공백으로 채워 보내므로 줄마다 앞뒤 공백을 걷어 낸다.
export function ga4Chunks(log: Ga4Entry[]): string[] {
  const chunks: string[] = [];
  for (const entry of log) {
    chunks.push(safeDecode(new URL(entry.url).search.replace(/^\?/, '')).trim());
    for (const line of (entry.postData ?? '').split('\n')) {
      const trimmed = line.trim();
      if (trimmed) chunks.push(safeDecode(trimmed));
    }
  }
  return chunks;
}

// 결과 화면에서 신고 화면으로 간다.
export async function openReportScreen(page: Page): Promise<void> {
  await expect(page.locator(ux('02.report_link'))).toBeVisible();
  await page.locator(ux('02.report_link')).click();
  await expectPath(page, '/report');
}

// 신고 화면에서 결과 화면으로 돌아온다.
export async function backToResult(page: Page): Promise<void> {
  await page.locator(ux('04.back_to_result_link')).click();
  await expectPath(page, '/result');
}

// 신고 화면에서 「학사일정이 틀렸어요」 와 날짜 버튼 하나를 골라 보내고 접수 안내를 기다린다.
export async function reportDated(page: Page, dateLabel = '2027년 5월 4일'): Promise<void> {
  const calendar = page.locator(ux('04.date_calendar'));
  await expect(calendar).toBeVisible();
  await page.locator(ux('04.reason_wrong_schedule')).click();
  await calendar.getByRole('button', { name: dateLabel }).click();
  await page.locator(ux('04.report_submit_button')).click();
  await expect(page.locator(ux('04.report_done'))).toBeVisible();
}

// 신고 화면에서 「추천이 우리 집과 맞지 않아요」 로 날짜 없이 보내고 접수 안내를 기다린다.
export async function reportNotFit(page: Page): Promise<void> {
  await expect(page.locator(ux('04.reason_not_fit'))).toBeVisible();
  await page.locator(ux('04.reason_not_fit')).click();
  await page.locator(ux('04.report_submit_button')).click();
  await expect(page.locator(ux('04.report_done'))).toBeVisible();
}

// 결과 화면 아래 가격 안내를 연다.
export async function openPricing(page: Page): Promise<void> {
  await expect(page.locator(ux('02.pricing_open_button'))).toBeVisible();
  await page.locator(ux('02.pricing_open_button')).click();
  await expect(page.locator(ux('03.pricing_title'))).toBeVisible();
}

// 구매 버튼 뒤 개인정보 동의 칸에 표시하고 이메일로 사전 등록해 완료 안내를 기다린다.
export async function signup(page: Page): Promise<void> {
  await page.locator(ux('03.purchase_button')).click();
  await page.locator(ux('03.privacy_checkbox')).click();
  await page.locator(ux('03.email_input')).fill(signupEmail);
  await page.locator(ux('03.signup_button')).click();
  await expect(page.locator(ux('03.signup_done'))).toBeVisible();
}

// 처음 받은 HTML 에서 data-ux-key 요소의 안쪽 HTML 을 뽑는다. 스크립트를 돌리지 않으므로 태그 이름이 같은 중첩을 세어 짝을 찾는다.
export function elementHtmls(html: string, id: string): string[] {
  const key = `ux.toy_venture_go_r3.${id}`.replace(/\./g, '\\.');
  const opening = new RegExp(`<([a-zA-Z0-9]+)\\b[^>]*\\bdata-ux-key="${key}"[^>]*>`, 'g');
  const inners: string[] = [];
  for (const match of html.matchAll(opening)) {
    const tag = match[1];
    const start = (match.index ?? 0) + match[0].length;
    const sameTag = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
    sameTag.lastIndex = start;
    let depth = 1;
    for (let next = sameTag.exec(html); next; next = sameTag.exec(html)) {
      if (next[0].endsWith('/>')) continue;
      depth += next[1] === '/' ? -1 : 1;
      if (depth === 0) {
        inners.push(html.slice(start, next.index));
        break;
      }
    }
  }
  return inners;
}

// 위 안쪽 HTML 에서 주석과 태그를 걷어 공백을 접은 글자만 남긴다.
export function elementTexts(html: string, id: string): string[] {
  return elementHtmls(html, id).map((inner) =>
    inner
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

// 학교를 찾아 고르고 연차를 넣어 계산한 뒤 결과 화면까지 간다. 페이지는 '/' 에서 시작해야 한다.
// 같은 context 에서 다시 연 페이지는 고른 학교가 되살아나 그 줄에 「고르기」 대신 「고른 학교」 가 보인다
// (brief 「UX 요지」). 그때는 고르기를 건너뛰고 고른 학교 표시만 확인한다.
export async function e2eCalculate(page: Page, leave = 2): Promise<void> {
  await page.locator(ux('01.school_search_input')).fill('예시');
  await page.locator(ux('01.school_search_button')).click();
  const pick = page.locator(ux('01.school_pick_button')).first();
  const selected = page.locator(ux('01.selected_school_label'));
  await expect(pick.or(selected).first()).toBeVisible();
  if (await pick.isVisible()) {
    await pick.click();
  }
  await expect(selected).toContainText(school.name);
  await page.locator(ux('01.leave_days_input')).fill(String(leave));
  await page.locator(ux('01.calculate_button')).click();
  await expectPath(page, '/result');
}
