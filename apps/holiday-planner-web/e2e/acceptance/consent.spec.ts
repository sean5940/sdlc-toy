import { expect, test } from '@playwright/test';
import {
  calculate,
  countEvents,
  openPricing,
  prepare,
  searchAndPick,
  signup,
  ux,
} from './e2eHelpers';

test('TC-toy-venture-go-r2-025 동의 전에는 GA4 요청이 없다', async ({ page }) => {
  const { ga4Log } = await prepare(page.context());
  await page.goto('/');

  const banner = page.locator(ux('01.consent_banner'));
  await expect(banner).toBeVisible();
  await searchAndPick(page);
  await page.waitForTimeout(5000);

  expect(ga4Log).toEqual([]);
  const accept = banner.locator(ux('01.consent_accept_button'));
  const reject = banner.locator(ux('01.consent_reject_button'));
  await expect(accept).toHaveText('동의');
  await expect(accept).toHaveAttribute('data-sdlc-consent', 'accept');
  await expect(reject).toHaveText('거절');
  const acceptBox = await accept.boundingBox();
  const rejectBox = await reject.boundingBox();
  expect(acceptBox).not.toBeNull();
  expect(rejectBox).not.toBeNull();
  expect(Math.abs((acceptBox?.width ?? 0) - (rejectBox?.width ?? 0))).toBeLessThanOrEqual(1);
  expect(Math.abs((acceptBox?.height ?? 0) - (rejectBox?.height ?? 0))).toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => localStorage.getItem('analytics_consent'))).toBeNull();
});

test('TC-toy-venture-go-r2-040 실제 브라우저에서 동의·거절에 따라 GA4 요청이 나가고 막힌다', async ({
  browser,
  baseURL,
  context,
  page,
}) => {
  test.setTimeout(90_000);

  // 동의
  const consented = await prepare(context);
  await page.goto('/');
  await expect(page.locator(ux('01.consent_banner'))).toBeVisible();
  await searchAndPick(page);
  expect(consented.ga4Log).toEqual([]);

  await page.locator('[data-sdlc-consent=accept]').click();
  await page.waitForTimeout(5000);
  expect(consented.ga4Log.some((entry) => entry.url.includes('gtag/js'))).toBe(true);
  expect(consented.ga4Log.some((entry) => new URL(entry.url).pathname.includes('/collect'))).toBe(true);
  expect(countEvents(consented.ga4Log, 'school_select_view')).toBe(1);

  const before = consented.ga4Log.length;
  const reopened = await context.newPage();
  await reopened.goto('/');
  await expect(reopened.locator(ux('01.school_search_input'))).toBeVisible();
  await expect(reopened.locator(ux('01.consent_banner'))).toHaveCount(0);
  // gtag 가 같은 세션의 두 번째 이후 hit 을 약 5초 묶어 보내므로(실측 5.19초) 고정 5초 대기로는 모자라 요청이 잡힐 때까지 기다린다.
  await expect
    .poll(() => countEvents(consented.ga4Log.slice(before), 'school_select_view'), { timeout: 15_000 })
    .toBe(1);
  // 중복 전송이 늦게 오지 않는지 한 번 더 본다.
  await reopened.waitForTimeout(5000);
  expect(countEvents(consented.ga4Log.slice(before), 'school_select_view')).toBe(1);

  // 거절
  const rejectedContext = await browser.newContext({ baseURL, timezoneId: 'Asia/Seoul' });
  try {
    const rejected = await prepare(rejectedContext);
    const rejectedPage = await rejectedContext.newPage();
    await rejectedPage.goto('/');
    await expect(rejectedPage.locator(ux('01.consent_banner'))).toBeVisible();
    await rejectedPage.locator('[data-sdlc-consent=reject]').click();
    await searchAndPick(rejectedPage);
    await calculate(rejectedPage, 2);
    await openPricing(rejectedPage);
    await signup(rejectedPage);

    const again = await rejectedContext.newPage();
    await again.goto('/');
    await expect(again.locator(ux('01.school_search_input'))).toBeVisible();
    await expect(again.locator(ux('01.consent_banner'))).toHaveCount(0);
    await again.waitForTimeout(5000);
    expect(rejected.ga4Log).toEqual([]);
  } finally {
    await rejectedContext.close();
  }
});
