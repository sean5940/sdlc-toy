import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { elementHtmls, elementTexts, prepare, ux } from './r3E2eHelpers';

test('TC-toy-venture-go-r3-013 학교별 안내 페이지의 처음 받은 HTML 에 새 목록과 자료 날짜가 있다', async ({ request }) => {
  const res = await request.get('/schools/7010001');
  expect(res.status()).toBe(200);
  const html = await res.text();

  expect(elementTexts(html, '06.page_title').join(' ')).toContain('예시초등학교');

  const closures = elementTexts(html, '06.closure_item');
  expect(closures).toContain('2027-05-03 재량휴업일');
  expect(closures.every((t) => !t.includes('2027-05-06'))).toBe(true);

  expect(elementTexts(html, '06.partial_list').join(' ')).toContain('일부 학년만 쉬는 날');
  const partialItems = elementHtmls(html, '06.partial_list').flatMap((inner) => elementTexts(inner, '06.partial_item'));
  expect(partialItems).toContain('2027-05-04 학년 체험학습 휴업(1·2학년)');

  expect(elementTexts(html, '06.data_date')).toEqual(['NEIS 자료 2027-04-28 기준']);
  expect(elementTexts(html, '06.school_notice')).toEqual(['학교 공지로 날짜를 확인하세요']);

  expect(fs.existsSync(path.resolve(process.cwd(), 'out', 'schools', '7010001.html'))).toBe(true);
  const sitemap = fs.readFileSync(path.resolve(process.cwd(), 'out', 'sitemap.xml'), 'utf8');
  expect(sitemap).toMatch(/<loc>[^<]*\/schools\/7010001<\/loc>/);
});

test('TC-toy-venture-go-r3-014 학교별 안내 페이지의 구간 안내가 새 규칙을 따른다', async ({ page }) => {
  await prepare(page.context());
  await page.goto('/schools/7010001');

  const items = page.locator(ux('06.break_item'));
  await expect(items).toHaveCount(1);
  await expect(items).toHaveText('2027-05-01 ~ 2027-05-03, 연차 1일이면 함께 쉬어요');
  await expect(items).not.toContainText('2027-05-04');
  await expect(items).not.toContainText('2027-05-05');
});
