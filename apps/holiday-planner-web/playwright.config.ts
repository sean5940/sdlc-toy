import { defineConfig, devices } from '@playwright/test';

const port = 4173;
const baseURL = `http://127.0.0.1:${port}`;

// 리포터는 명령 인자(`--reporter=list,json`)가 정하므로 여기에 고정하지 않는다.
export default defineConfig({
  testDir: 'e2e',
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  use: {
    baseURL,
    timezoneId: 'Asia/Seoul',
  },
  // fixture 로 정적 내보내기한 out/ 을 띄운다. 빌드는 명령이 먼저 돌린다(CIC-0010).
  webServer: {
    command: `npx serve out -l ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
