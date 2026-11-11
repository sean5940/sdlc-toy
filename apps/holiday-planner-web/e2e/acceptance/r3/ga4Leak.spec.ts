import { expect, test } from '@playwright/test';
import {
  backToResult,
  countLeaks,
  e2eCalculate,
  eventNames,
  leakStrings,
  openPricing,
  openReportScreen,
  prepare,
  reportDated,
  reportNotFit,
  signup,
  signupEmail,
  ux,
} from './r3E2eHelpers';

test('TC-toy-venture-go-r3-026 GA4 요청에 학교 정보와 이메일이 없다', async ({ page }) => {
  test.setTimeout(120_000);
  const { ga4Log, apiLog } = await prepare(page.context());

  await page.goto('/');
  // 동의 버튼이나 학교 검색 칸이 없는 화면에서 click 이 시험 시간 초과까지 기다리지 않게 먼저 단언한다
  await expect(page.locator('[data-sdlc-consent=accept]')).toBeVisible();
  await expect(page.locator(ux('01.school_search_input'))).toBeVisible();
  await page.locator('[data-sdlc-consent=accept]').click();
  await e2eCalculate(page);

  await openReportScreen(page);
  await backToResult(page);
  await openReportScreen(page);
  await reportDated(page);
  await backToResult(page);
  await openReportScreen(page);
  await reportNotFit(page);
  await backToResult(page);

  await openPricing(page);
  await signup(page);
  await page.waitForTimeout(5000);

  const names = eventNames(ga4Log);
  expect(names).toContain('plan_calculated');
  expect(names).toContain('schedule_report_submit');
  expect(names).toContain('pricing_view');

  const needles = [
    ...leakStrings,
    signupEmail,
    encodeURIComponent(signupEmail),
    encodeURIComponent(leakStrings[1]),
  ];
  expect(countLeaks(ga4Log, needles)).toBe(0);

  const reports = apiLog.filter((r) => r.path.endsWith('/api/reports'));
  expect(reports).toHaveLength(2);
  for (const report of reports) {
    expect(Object.keys(JSON.parse(report.body ?? '{}')).sort()).toEqual(['date_kind', 'reason', 'wrong_date']);
  }
});
