import { expect, test } from '@playwright/test';
import {
  backToResult,
  countEvents,
  e2eCalculate,
  ga4Chunks,
  openPricing,
  openReportScreen,
  prepare,
  reportDated,
  signup,
  ux,
} from './r3E2eHelpers';

test('TC-toy-venture-go-r3-031 실제 브라우저에서 동의 전후·거절에 따라 새 이벤트가 나가고 막힌다', async ({
  browser,
  baseURL,
  context,
  page,
}) => {
  test.setTimeout(150_000);

  // 동의
  const consented = await prepare(context);
  await page.goto('/');
  await expect(page.locator(ux('01.school_search_input'))).toBeVisible();
  await expect(page.locator('[data-sdlc-consent=accept]')).toBeVisible();
  await e2eCalculate(page);
  await openReportScreen(page);
  await reportDated(page);
  await page.waitForTimeout(5000);
  expect(consented.ga4Log).toEqual([]);

  await page.locator('[data-sdlc-consent=accept]').click();
  await expect
    .poll(() => countEvents(consented.ga4Log, 'schedule_report_submit'), { timeout: 15_000 })
    .toBe(1);
  await page.waitForTimeout(5000);
  for (const name of ['school_select_view', 'plan_calculated', 'schedule_report_click', 'schedule_report_submit']) {
    expect(countEvents(consented.ga4Log, name), name).toBe(1);
  }
  const chunks = ga4Chunks(consented.ga4Log);
  const planChunk = chunks.find((chunk) => /(^|&)en=plan_calculated(&|$)/.test(chunk)) ?? '';
  expect(planChunk).toMatch(/closure_days=1(&|$)/);
  expect(planChunk).toMatch(/partial_grade_days=1(&|$)/);
  expect(planChunk).toMatch(/data_load_date=2027-04-28(&|$)/);
  const submitChunk = chunks.find((chunk) => /(^|&)en=schedule_report_submit(&|$)/.test(chunk)) ?? '';
  expect(submitChunk).toMatch(/wrong_date=2027-05-04(&|$)/);
  expect(submitChunk).toMatch(/date_kind=partial_grade(&|$)/);

  // 거절
  const rejectedContext = await browser.newContext({ baseURL, timezoneId: 'Asia/Seoul' });
  try {
    const rejected = await prepare(rejectedContext);
    const rejectedPage = await rejectedContext.newPage();
    await rejectedPage.goto('/');
    await expect(rejectedPage.locator('[data-sdlc-consent=reject]')).toBeVisible();
    await expect(rejectedPage.locator(ux('01.school_search_input'))).toBeVisible();
    await rejectedPage.locator('[data-sdlc-consent=reject]').click();
    await e2eCalculate(rejectedPage);
    await openReportScreen(rejectedPage);
    await reportDated(rejectedPage);
    await backToResult(rejectedPage);
    await openPricing(rejectedPage);
    await signup(rejectedPage);

    const again = await rejectedContext.newPage();
    await again.goto('/');
    await expect(again.locator(ux('01.school_search_input'))).toBeVisible();
    await e2eCalculate(again);
    await again.waitForTimeout(5000);
    expect(rejected.ga4Log).toEqual([]);
  } finally {
    await rejectedContext.close();
  }
});
