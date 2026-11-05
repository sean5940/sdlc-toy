import type { ReportReason } from '../api/plannerApi';
import type { IsoDate } from './calendarDate';

export const minSearchLength = 2;

const MAX_LEAVE_DAYS = 25;
const EMAIL_FORMAT = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function normalizeSearchQuery(input: string): string {
  return input.replace(/\s/g, '');
}

export function isSearchableQuery(input: string): boolean {
  return [...normalizeSearchQuery(input)].length >= minSearchLength;
}

export function parseLeaveDays(input: string): number | null {
  const trimmed = input.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return value <= MAX_LEAVE_DAYS ? value : null;
}

export type SignupProblem = 'consent_missing' | 'invalid_email';

export function validateSignup(input: { email: string; consent: boolean }): SignupProblem[] {
  const problems: SignupProblem[] = [];
  if (!input.consent) problems.push('consent_missing');
  if (!EMAIL_FORMAT.test(input.email)) problems.push('invalid_email');
  return problems;
}

export type ReportProblem = 'reason_missing' | 'date_missing';

// 인터페이스 스텁이다. 신고 화면을 구현하는 task 가 검사를 채운다.
export function validateReport(input: { reason: ReportReason | null; wrongDate: IsoDate | null }): ReportProblem[] {
  return [];
}
