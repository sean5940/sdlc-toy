import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { elementTexts, prepare, ux } from './e2eHelpers';

test('TC-toy-venture-go-r2-018 학교별 안내 페이지의 처음 받은 HTML 에 내용이 들어 있다', async ({ request }) => {
  const response = await request.get('/schools/7010001');
  expect(response.status()).toBe(200);
  const html = await response.text();

  const title = /<title>([\s\S]*?)<\/title>/.exec(html)?.[1] ?? '';
  expect(title).toContain('예시초등학교');
  expect(title).toContain('재량휴업일');

  const closures = elementTexts(html, '06.closure_item').join(' ');
  expect(closures).toContain('2027-05-03');
  expect(closures).toContain('2027-05-04');
  expect(elementTexts(html, '06.data_date').join(' ')).toContain('2027-05-01');
  expect(elementTexts(html, '06.school_notice').join(' ')).toContain('학교 공지로 날짜를 확인하세요');

  const sitemap = fs.readFileSync(path.resolve(process.cwd(), 'out', 'sitemap.xml'), 'utf8');
  expect(sitemap).toMatch(/<loc>[^<]*\/schools\/7010001<\/loc>/);
});

test('TC-toy-venture-go-r2-019 학교별 안내 페이지가 아이 휴일 구간마다 필요한 연차 일수를 보인다', async ({ page }) => {
  await prepare(page.context());
  await page.goto('/schools/7010001');

  const items = page.locator(ux('06.break_item'));
  await expect(items).toHaveCount(1);
  await expect(items).toHaveText('2027-05-01 ~ 2027-05-05, 연차 2일이면 함께 쉬어요');

  const lines = (await page.locator('body').innerText()).split('\n').map((line) => line.trim());
  expect(lines.filter((line) => line.startsWith('2027-05-08'))).toEqual([]);
});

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
