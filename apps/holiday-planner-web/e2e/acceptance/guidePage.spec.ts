import { expect, test } from '@playwright/test';
import { prepare, ux } from './e2eHelpers';

test('TC-toy-venture-go-r2-020 다가오는 휴업일이 없는 학교는 없음 안내를 보인다', async ({ page }) => {
  await prepare(page.context());
  await page.goto('/schools/7010004');

  await expect(page.locator(ux('06.guide_empty'))).toHaveText('다가오는 재량휴업일·방학 정보가 아직 없어요');
  await expect(page.locator(ux('06.closure_item'))).toHaveCount(0);
  await expect(page.locator(ux('06.break_item'))).toHaveCount(0);
  await expect(page.locator(ux('06.selected_school'))).toContainText('예시중앙초등학교');
  await expect(page.locator(ux('06.leave_days_input'))).toBeVisible();
  await expect(page.locator(ux('06.calculate_button'))).toBeVisible();
});
