import { expect, test, type Page } from '@playwright/test';
import { e2eCalculate, expectPath, prepare, ux } from './r3E2eHelpers';

test.use({ viewport: { width: 375, height: 812 } });

async function scrollWidth(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth);
}

test('TC-toy-venture-go-r3-027 375 픽셀 너비에서 바뀐 화면의 가로 넘침이 없다', async ({ page }) => {
  await prepare(page.context());

  await page.goto('/');
  await expect(page.locator(ux('01.consent_banner'))).toBeVisible();
  await expect(page.locator(ux('01.school_search_input'))).toBeVisible();
  await e2eCalculate(page);
  await expect(page.locator(ux('02.closure_list'))).toBeVisible();
  await expect(page.locator(ux('02.partial_list'))).toBeVisible();
  await expect(page.locator(ux('02.data_date'))).toBeVisible();
  const resultWidth = await scrollWidth(page);

  await page.locator(ux('02.report_link')).click();
  await expectPath(page, '/report');
  const calendar = page.locator(ux('04.date_calendar'));
  await expect(calendar).toBeVisible();
  await calendar.getByRole('button', { name: '2027년 5월 4일' }).click();
  await expect(page.locator(ux('04.date_kind'))).toBeVisible();
  const reportWidth = await scrollWidth(page);

  await page.goto('/schools/7010001');
  await expect(page.locator(ux('06.page_title'))).toBeVisible();
  const guideWidth = await scrollWidth(page);

  expect(resultWidth, '/result scrollWidth').toBeLessThanOrEqual(375);
  expect(reportWidth, '/report scrollWidth').toBeLessThanOrEqual(375);
  expect(guideWidth, '/schools/7010001 scrollWidth').toBeLessThanOrEqual(375);
});
