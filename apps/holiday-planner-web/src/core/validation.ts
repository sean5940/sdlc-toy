// 스텁: 몸통은 타입 기본값만 돌려준다.
export const minSearchLength = 2;

export function normalizeSearchQuery(input: string): string {
  return '';
}

export function isSearchableQuery(input: string): boolean {
  return false;
}

export function parseLeaveDays(input: string): number | null {
  return null;
}

export type SignupProblem = 'consent_missing' | 'invalid_email';

export function validateSignup(input: { email: string; consent: boolean }): SignupProblem[] {
  return [];
}
