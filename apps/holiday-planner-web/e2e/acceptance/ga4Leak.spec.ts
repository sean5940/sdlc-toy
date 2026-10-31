import { expect, test } from '@playwright/test';
import {
  calculate,
  eventNames,
  expectPath,
  leakStrings,
  openPricing,
  prepare,
  searchAndPick,
  signup,
  signupEmail,
  ux,
  type Ga4Entry,
} from './e2eHelpers';

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function countLeaks(log: Ga4Entry[], needles: string[]): number {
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

test('TC-toy-venture-go-r2-037 GA4 요청에 학교 정보와 이메일이 없다', async ({ page }) => {
  test.setTimeout(60_000);
  const { ga4Log } = await prepare(page.context());

  await page.goto('/');
  // 동의 버튼이 없는 화면에서 click 이 시험 시간 초과까지 기다리지 않게 먼저 단언한다
  await expect(page.locator('[data-sdlc-consent=accept]')).toBeVisible();
  await page.locator('[data-sdlc-consent=accept]').click();
  await searchAndPick(page);
  await calculate(page, 2);

  await page.locator(ux('02.report_link')).click();
  await expectPath(page, '/report');
  await page.locator(ux('04.reason_not_fit')).click();
  await page.locator(ux('04.report_submit_button')).click();
  await expect(page.locator(ux('04.report_done'))).toBeVisible();
  await page.locator(ux('04.back_to_result_link')).click();
  await expectPath(page, '/result');

  await openPricing(page);
  await signup(page);
  await page.waitForTimeout(5000);

  const collects = ga4Log.filter((entry) => new URL(entry.url).pathname.includes('/collect'));
  expect(collects.length).toBeGreaterThanOrEqual(1);
  expect(eventNames(ga4Log)).toContain('plan_calculated');

  const needles = [
    ...leakStrings,
    signupEmail,
    encodeURIComponent(signupEmail),
    encodeURIComponent(leakStrings[1]),
  ];
  expect(countLeaks(ga4Log, needles)).toBe(0);
});
