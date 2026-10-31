import { describe, expect, it } from 'vitest';
import { buildApiOrigin, siteUrl } from './apiOrigin';

function env(values: Record<string, string>): NodeJS.ProcessEnv {
  return values as NodeJS.ProcessEnv;
}

describe('buildApiOrigin', () => {
  it('HOLIDAY_PLANNER_API_ORIGIN 끝에 슬래시가 있으면 떼고 돌려준다', () => {
    expect(buildApiOrigin(env({ HOLIDAY_PLANNER_API_ORIGIN: 'https://api.test.local//' }))).toBe(
      'https://api.test.local',
    );
  });

  it('환경 변수가 비어 있으면 운영 API 기본 주소를 돌려준다', () => {
    expect(buildApiOrigin(env({ HOLIDAY_PLANNER_API_ORIGIN: '' }))).toBe(
      'https://holiday-planner-api-ywaa7hchaa-du.a.run.app',
    );
  });
});

describe('siteUrl', () => {
  it('SDLC_SITE_URL 과 SITE_BASE_URL 이 모두 있으면 SDLC_SITE_URL 을 쓴다', () => {
    const url = siteUrl(env({ SDLC_SITE_URL: 'https://a.test.local', SITE_BASE_URL: 'https://b.test.local' }));

    expect(url.origin).toBe('https://a.test.local');
  });

  it('SDLC_SITE_URL 이 비어 있으면 SITE_BASE_URL 을 쓴다', () => {
    const url = siteUrl(env({ SDLC_SITE_URL: '', SITE_BASE_URL: 'https://b.test.local' }));

    expect(url.origin).toBe('https://b.test.local');
  });

  it('둘 다 없으면 http://localhost:3000 을 쓴다', () => {
    expect(siteUrl(env({})).origin).toBe('http://localhost:3000');
  });
});
