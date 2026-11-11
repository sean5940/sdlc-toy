import { expect, test } from '@playwright/test';
import { prepare, searchAndPick, type Ga4Entry } from './acceptance/e2eHelpers';

// 수집 요청의 page_location 은 첫 hit 에서 URL 쿼리의 dl 로 온다(실측).
function pageLocations(log: Ga4Entry[]): string[] {
  const found: string[] = [];
  for (const entry of log) {
    const url = new URL(entry.url);
    if (!url.pathname.includes('/collect')) continue;
    const location = url.searchParams.get('dl');
    if (location) found.push(location);
  }
  return found;
}

test('?sdlc_smoke=1 로 연 첫 화면에서 동의하면 수집 요청의 page_location 이 ?sdlc_smoke=1 로 끝난다', async ({
  context,
  page,
}) => {
  test.setTimeout(60_000);

  const { ga4Log } = await prepare(context);
  await page.goto('/?sdlc_smoke=1');
  await searchAndPick(page);
  await page.locator('[data-sdlc-consent=accept]').click();

  await expect.poll(() => pageLocations(ga4Log).length, { timeout: 15_000 }).toBeGreaterThan(0);
  for (const location of pageLocations(ga4Log)) {
    expect(location).toMatch(/\?sdlc_smoke=1$/);
  }
});
