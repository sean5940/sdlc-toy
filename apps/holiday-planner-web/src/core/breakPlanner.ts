import { addDays, daysBetween, isIsoDate, isWeekend } from './calendarDate';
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

interface PlanDay {
  date: IsoDate;
  // 부모도 쉬는 날(토·일·공휴일)
  parentOff: boolean;
  // 아이가 쉬는 날(부모 휴일 + 학교 휴업일)
  childOff: boolean;
}

// 계산 기간 [today, scheduleEnd] 의 날마다 쉬는 여부를 만든다. 기간이 없거나 날짜가 틀리면 빈 배열이다.
function periodDays(input: PlanInput): PlanDay[] {
  const { today, scheduleEnd } = input;
  if (scheduleEnd === null || !isIsoDate(today) || !isIsoDate(scheduleEnd)) return [];
  const length = daysBetween(today, scheduleEnd) + 1;
  if (length < 1) return [];
  const holidays = new Set(input.holidays);
  const closures = new Set(input.schoolClosures);
  const days: PlanDay[] = [];
  for (let i = 0; i < length; i += 1) {
    const date = addDays(today, i);
    const parentOff = isWeekend(date) || holidays.has(date);
    days.push({ date, parentOff, childOff: parentOff || closures.has(date) });
  }
  return days;
}

// 아이 휴일이 이어진 최대 구간들(시작·끝 인덱스, 끝 포함)
function childOffRuns(days: readonly PlanDay[]): Array<[number, number]> {
  const runs: Array<[number, number]> = [];
  let start = -1;
  for (let i = 0; i <= days.length; i += 1) {
    const off = i < days.length && days[i]!.childOff;
    if (off && start < 0) start = i;
    if (!off && start >= 0) {
      runs.push([start, i - 1]);
      start = -1;
    }
  }
  return runs;
}

function leaveNeeded(day: PlanDay): number {
  return day.parentOff ? 0 : 1;
}

export function planBreak(input: PlanInput & { leaveDays: number }): BreakPlan | null {
  if (!Number.isFinite(input.leaveDays) || input.leaveDays < 0) return null;
  const limit = Math.floor(input.leaveDays);
  const days = periodDays(input);
  let best: { from: number; to: number } | null = null;
  for (const [runStart, runEnd] of childOffRuns(days)) {
    let left = runStart;
    let used = 0;
    for (let right = runStart; right <= runEnd; right += 1) {
      used += leaveNeeded(days[right]!);
      while (used > limit && left <= right) {
        used -= leaveNeeded(days[left]!);
        left += 1;
      }
      const length = right - left + 1;
      // 같은 길이면 먼저 찾은(시작이 이른) 윈도를 유지한다.
      if (length > 0 && (best === null || length > best.to - best.from + 1)) {
        best = { from: left, to: right };
      }
    }
  }
  if (best === null) return null;
  const chosen = days.slice(best.from, best.to + 1);
  return {
    start: chosen[0]!.date,
    end: chosen[chosen.length - 1]!.date,
    days: chosen.length,
    leaveDates: chosen.filter((d) => !d.parentOff).map((d) => d.date),
  };
}

export type DayKind = 'weekend' | 'holiday' | 'closure' | 'school';

export function dayKind(date: IsoDate, input: PlanInput): DayKind {
  if (input.holidays.includes(date)) return 'holiday';
  if (isWeekend(date)) return 'weekend';
  if (input.schoolClosures.includes(date)) return 'closure';
  return 'school';
}

export interface BreakHint {
  start: IsoDate;
  end: IsoDate;
  days: number;
  leaveNeeded: number;
}

export function breakHints(input: PlanInput & { minDays?: number }): BreakHint[] {
  const minDays = input.minDays ?? 3;
  const days = periodDays(input);
  const hints: BreakHint[] = [];
  for (const [from, to] of childOffRuns(days)) {
    const length = to - from + 1;
    if (length < minDays) continue;
    const run = days.slice(from, to + 1);
    hints.push({
      start: days[from]!.date,
      end: days[to]!.date,
      days: length,
      leaveNeeded: run.reduce((sum, d) => sum + leaveNeeded(d), 0),
    });
  }
  return hints;
}

export type ClosureEntry =
  | { kind: 'closure'; date: IsoDate }
  | { kind: 'vacation'; start: IsoDate; end: IsoDate };

const VACATION_MIN_WEEKDAYS = 5;

export function closureEntries(input: PlanInput): ClosureEntry[] {
  const days = periodDays(input);
  const closures = new Set(input.schoolClosures);
  // 평일 휴업일의 기간 안 인덱스(오름차순, 중복 없음)
  const weekdayClosures = days.flatMap((d, i) => (!d.parentOff && closures.has(d.date) ? [i] : []));
  const groups: number[][] = [];
  for (const index of weekdayClosures) {
    const group = groups[groups.length - 1];
    const prev = group?.[group.length - 1];
    // 두 평일 휴업일 사이가 모두 주말·공휴일이면 같은 묶음이다.
    const connected = prev !== undefined && days.slice(prev + 1, index).every((d) => d.parentOff);
    if (group !== undefined && connected) group.push(index);
    else groups.push([index]);
  }
  return groups.flatMap((group): ClosureEntry[] =>
    group.length >= VACATION_MIN_WEEKDAYS
      ? [{ kind: 'vacation', start: days[group[0]!]!.date, end: days[group[group.length - 1]!]!.date }]
      : group.map((i): ClosureEntry => ({ kind: 'closure', date: days[i]!.date })),
  );
}
