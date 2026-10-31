// Cloud Run 주소는 상류 확인 전이라 빈 문자열이다. 값이 오면 이 상수 한 줄만 바꾼다.
export const defaultBuildApiOrigin: string = '';

const defaultSiteUrl = 'http://localhost:3000';

// 빈 문자열은 값이 없는 것으로 본다.
function nonEmpty(value: string | undefined): string | undefined {
  return value === undefined || value === '' ? undefined : value;
}

export function buildApiOrigin(env: NodeJS.ProcessEnv = process.env): string {
  const origin = nonEmpty(env.HOLIDAY_PLANNER_API_ORIGIN) ?? defaultBuildApiOrigin;
  return origin.replace(/\/+$/, '');
}

export function siteUrl(env: NodeJS.ProcessEnv = process.env): URL {
  return new URL(nonEmpty(env.SDLC_SITE_URL) ?? nonEmpty(env.SITE_BASE_URL) ?? defaultSiteUrl);
}
