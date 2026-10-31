import { expect, test } from '@playwright/test';
import { expectPath, prepare, ux } from './e2eHelpers';

test('TC-toy-venture-go-r2-024 새 사이트에 없는 경로는 계산기로 이끈다', async ({ page }) => {
  await prepare(page.context());
  await page.goto('/no-such-page-xyz');
  await expect(page.locator('body')).toContainText('찾는 페이지가 없어요');

  await page.getByRole('link', { name: '계산기로 가기' }).click();
  await expectPath(page, '/');
  await expect(page.locator(ux('01.school_search_input'))).toBeVisible();
});
