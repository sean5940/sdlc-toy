import type { PlanInput } from './breakPlanner';
import type { IsoDate } from './calendarDate';
import type { PlannerCalendar, ScheduleRow } from './plannerCalendar';
import type { SchoolLevel } from './school';

// 인터페이스 스텁이다. 몸통은 분류를 구현하는 task 가 채운다.

export type DateKind = 'holiday' | 'closure' | 'partial_grade' | 'workday';

export const restCategories: readonly string[] = ['휴업일', '공휴일'];

export function gradeCount(level: SchoolLevel): number {
  return 0;
}

export function isPartialGradeRow(row: ScheduleRow, level: SchoolLevel): boolean {
  return false;
}

export interface DayInfo {
  date: IsoDate;
  kind: DateKind;
  eventName: string;
  grades: number[];
}

export interface ScheduleView {
  period: { start: IsoDate; end: IsoDate } | null;
  days: DayInfo[];
  closureDates: IsoDate[];
  partialDates: IsoDate[];
  dataLoadDate: IsoDate | null;
}

export function classifySchedule(input: {
  today: IsoDate;
  calendar: PlannerCalendar;
  level: SchoolLevel;
}): ScheduleView {
  return { period: null, days: [], closureDates: [], partialDates: [], dataLoadDate: null };
}

export function kindOf(view: ScheduleView, date: IsoDate): DateKind | null {
  return null;
}

export function planInputOf(view: ScheduleView, calendar: PlannerCalendar, today: IsoDate): PlanInput {
  return { today, scheduleEnd: null, holidays: [], schoolClosures: [] };
}

export function closureLines(view: ScheduleView): string[] {
  return [];
}

export function partialLines(view: ScheduleView): string[] {
  return [];
}

export function dataDateText(date: IsoDate | null): string {
  return '';
}

export function dataLoadDateParam(date: IsoDate | null): string {
  return '';
}

export function dateKindLabel(kind: DateKind): string {
  return '';
}

export function stripLabel(day: DayInfo, holidays: readonly IsoDate[]): string {
  return '';
}
