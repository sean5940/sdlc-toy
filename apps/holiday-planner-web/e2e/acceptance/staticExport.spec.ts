import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { calculate, prepare, searchAndPick, ux } from './e2eHelpers';

const ga4Hosts = ['googletagmanager.com', 'google-analytics.com', 'analytics.google.com'];
const fontHosts = ['fonts.googleapis.com', 'fonts.gstatic.com'];

function isGa4Host(host: string): boolean {
  return ga4Hosts.some((h) => host === h || host.endsWith(`.${h}`));
}

test('TC-toy-venture-go-r2-035 빌드 산출물이 정적 파일만으로 돈다', async ({ page, baseURL }) => {
  await prepare(page.context());
  const urls: string[] = [];
  page.on('request', (request) => urls.push(request.url()));

  const files = ['index.html', 'about.html', 'schools/7010001.html', 'schools/7010004.html'];
  for (const file of files) {
    expect(fs.existsSync(path.resolve(process.cwd(), 'out', file)), `out/${file} 이 있어야 한다`).toBe(true);
  }

  await page.goto('/');
  await page.locator('[data-sdlc-consent=accept]').click();
  await searchAndPick(page);
  await calculate(page, 2);
  await expect(page.locator(ux('02.break_range'))).toBeVisible();

  const staticOrigin = new URL(baseURL ?? 'http://127.0.0.1:4173').origin;
  const outside = urls.filter((url) => {
    const parsed = new URL(url);
    if (parsed.protocol === 'data:' || parsed.protocol === 'blob:') return false;
    return parsed.origin !== staticOrigin && !isGa4Host(parsed.hostname);
  });
  expect(outside).toEqual([]);
  expect(urls.filter((url) => fontHosts.includes(new URL(url).hostname))).toEqual([]);
});
