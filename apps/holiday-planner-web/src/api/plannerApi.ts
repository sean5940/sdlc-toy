// 스텁: 몸통은 타입 기본값만 돌려준다.
import type { IsoDate } from '../core/calendarDate';
import type { PlannerCalendar } from '../core/plannerCalendar';
import type { School } from '../core/school';

export abstract class PlannerApiError extends Error {}

export class PlannerOffline extends PlannerApiError {}

export class PlannerServerError extends PlannerApiError {
  readonly status: number | null = null;
}

export type ReportReason = 'wrong_schedule' | 'not_fit' | 'other';

export interface PlannerApi {
  searchSchools(normalizedQuery: string): Promise<School[]>;
  lookupSchool(schoolCode: string): Promise<School | null>;
  fetchCalendar(school: School, from: IsoDate): Promise<PlannerCalendar>;
  preregister(email: string): Promise<void>;
  submitReport(reason: ReportReason): Promise<void>;
}

export function createHttpPlannerApi(options?: {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  isOnline?: () => boolean;
}): PlannerApi {
  return {
    searchSchools: async () => [],
    lookupSchool: async () => null,
    fetchCalendar: async () => ({ scheduleEnd: null, schoolClosures: [], holidays: [] }),
    preregister: async () => {},
    submitReport: async () => {},
  };
}
