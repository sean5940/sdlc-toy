import { expect, test, type Page } from '@playwright/test';
import { calculate, expectPath, openPricing, prepare, searchAndPick, serviceName, ux } from './e2eHelpers';

async function expectServiceName(page: Page, screen: string): Promise<void> {
  await expect(page.locator(ux(`${screen}.service_name`))).toHaveText(serviceName);
  await expect(page).toHaveTitle(new RegExp(serviceName));
}

test('TC-toy-venture-go-r2-022 모든 화면에 새 서비스 이름이 보인다', async ({ page }) => {
  await prepare(page.context());

  await page.goto('/');
  await expectServiceName(page, '01');

  await searchAndPick(page);
  await calculate(page, 2);
  await expectServiceName(page, '02');

  await openPricing(page);
  await expectServiceName(page, '02');

  await page.locator(ux('02.report_link')).click();
  await expectPath(page, '/report');
  await expectServiceName(page, '04');

  await page.goto('/about');
  await expectServiceName(page, '05');

  await page.goto('/schools/7010001');
  await expectServiceName(page, '06');
});
