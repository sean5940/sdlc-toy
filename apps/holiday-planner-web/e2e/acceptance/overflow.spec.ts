import { expect, test, type Page } from '@playwright/test';
import { calculate, openPricing, prepare, searchAndPick, expectPath, ux } from './e2eHelpers';

test.use({ viewport: { width: 375, height: 812 } });

async function scrollWidth(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth);
}

test('TC-toy-venture-go-r2-036 375 픽셀 너비에서 가로 넘침이 없다', async ({ page }) => {
  await prepare(page.context());
  const widths: Record<string, number> = {};

  await page.goto('/');
  await expect(page.locator(ux('01.consent_banner'))).toBeVisible();
  widths['/'] = await scrollWidth(page);

  await searchAndPick(page);
  await calculate(page, 2);
  widths['/result'] = await scrollWidth(page);

  await openPricing(page);
  widths['/result 가격 안내'] = await scrollWidth(page);

  await page.locator(ux('02.report_link')).click();
  await expectPath(page, '/report');
  await expect(page.locator(ux('04.report_submit_button'))).toBeVisible();
  widths['/report'] = await scrollWidth(page);

  for (const route of ['/about', '/schools/7010001', '/schools/7010004']) {
    await page.goto(route);
    await expect(page.locator('main, body').first()).toBeVisible();
    widths[route] = await scrollWidth(page);
  }

  expect(Object.keys(widths)).toHaveLength(7);
  for (const [route, width] of Object.entries(widths)) {
    expect(width, `${route} scrollWidth`).toBeLessThanOrEqual(375);
  }
});
