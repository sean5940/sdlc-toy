// 빌드 때 안내 데이터를 받는 운영 holiday-planner-api(Cloud Run) 주소다. S6 운영 빌드가 이 값을 쓴다.
export const defaultBuildApiOrigin: string = 'https://holiday-planner-api-ywaa7hchaa-du.a.run.app';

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
