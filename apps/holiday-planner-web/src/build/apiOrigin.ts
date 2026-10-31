// 스텁: Cloud Run 주소는 상류 확인 전이라 빈 문자열이다.
export const defaultBuildApiOrigin: string = '';

export function buildApiOrigin(env?: NodeJS.ProcessEnv): string {
  return '';
}

export function siteUrl(env?: NodeJS.ProcessEnv): URL {
  return new URL('http://localhost:3000');
}
