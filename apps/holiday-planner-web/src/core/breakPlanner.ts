// 스텁: 몸통은 타입 기본값만 돌려준다.
import type { IsoDate } from './calendarDate';

export interface PlanInput {
  today: IsoDate;
  scheduleEnd: IsoDate | null;
  holidays: readonly IsoDate[];
  schoolClosures: readonly IsoDate[];
}

export interface BreakPlan {
  start: IsoDate;
  end: IsoDate;
  days: number;
  leaveDates: IsoDate[];
}

export function planBreak(input: PlanInput & { leaveDays: number }): BreakPlan | null {
  return null;
}

export type DayKind = 'weekend' | 'holiday' | 'closure' | 'school';

export function dayKind(date: IsoDate, input: PlanInput): DayKind {
  return 'school';
}

export interface BreakHint {
  start: IsoDate;
  end: IsoDate;
  days: number;
  leaveNeeded: number;
}

export function breakHints(input: PlanInput & { minDays?: number }): BreakHint[] {
  return [];
}

export type ClosureEntry =
  | { kind: 'closure'; date: IsoDate }
  | { kind: 'vacation'; start: IsoDate; end: IsoDate };

export function closureEntries(input: PlanInput): ClosureEntry[] {
  return [];
}
