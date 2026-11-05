import type { PlanInput } from './breakPlanner';
import { addDays, daysBetween, isIsoDate, isWeekend } from './calendarDate';
import type { IsoDate } from './calendarDate';
import type { PlannerCalendar, ScheduleRow } from './plannerCalendar';
import type { SchoolLevel } from './school';

export type DateKind = 'holiday' | 'closure' | 'partial_grade' | 'workday';

export const restCategories: readonly string[] = ['휴업일', '공휴일'];

export function gradeCount(level: SchoolLevel): number {
  return level === 'elementary' ? 6 : 3;
}

// 학교급 학년 칸에 Y 와 N 이 함께 있는 행이다. Y·N 밖의 값은 세지 않는다.
export function isPartialGradeRow(row: ScheduleRow, level: SchoolLevel): boolean {
  const cells = row.grades.slice(0, gradeCount(level));
  return cells.includes('Y') && cells.includes('N');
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

// 행사 이름을 응답 순서대로 빈 이름 없이 겹치지 않게 ', ' 로 잇는다.
function joinEventNames(rows: readonly ScheduleRow[]): string {
  const names: string[] = [];
  for (const row of rows) {
    const name = row.eventName ?? '';
    if (name !== '' && !names.includes(name)) names.push(name);
  }
  return names.join(', ');
}

// 앞 8자리가 YYYYMMDD 로 읽히는 loadedAt 가운데 가장 늦은 날짜. 없으면 null.
function latestLoadDate(rows: readonly ScheduleRow[]): IsoDate | null {
  let latest: IsoDate | null = null;
  for (const row of rows) {
    const head = row.loadedAt?.slice(0, 8) ?? '';
    if (!/^\d{8}$/.test(head)) continue;
    const date = `${head.slice(0, 4)}-${head.slice(4, 6)}-${head.slice(6, 8)}`;
    if (isIsoDate(date) && (latest === null || date > latest)) latest = date;
  }
  return latest;
}

function classifyDay(
  date: IsoDate,
  calendar: PlannerCalendar,
  holidays: ReadonlySet<IsoDate>,
  level: SchoolLevel,
): DayInfo {
  if (isWeekend(date) || holidays.has(date)) return { date, kind: 'holiday', eventName: '', grades: [] };
  const allRows = calendar.scheduleRows;
  if (allRows === undefined) {
    const closed = calendar.schoolClosures.includes(date);
    return { date, kind: closed ? 'closure' : 'workday', eventName: '', grades: [] };
  }
  const restRows = allRows.filter((row) => row.date === date && row.category !== null && restCategories.includes(row.category));
  if (restRows.length === 0) return { date, kind: 'workday', eventName: '', grades: [] };
  const wholeRows = restRows.filter((row) => !isPartialGradeRow(row, level));
  if (wholeRows.length > 0) return { date, kind: 'closure', eventName: joinEventNames(wholeRows), grades: [] };
  const grades = new Set<number>();
  for (const row of restRows) {
    row.grades.slice(0, gradeCount(level)).forEach((cell, i) => {
      if (cell === 'Y') grades.add(i + 1);
    });
  }
  return {
    date,
    kind: 'partial_grade',
    eventName: joinEventNames(restRows),
    grades: [...grades].sort((a, b) => a - b),
  };
}

export function classifySchedule(input: {
  today: IsoDate;
  calendar: PlannerCalendar;
  level: SchoolLevel;
}): ScheduleView {
  const { today, calendar, level } = input;
  const { scheduleEnd } = calendar;
  const dataLoadDate = latestLoadDate(calendar.scheduleRows ?? []);
  const empty = { period: null, days: [], closureDates: [], partialDates: [], dataLoadDate };
  if (scheduleEnd === null || !isIsoDate(today) || !isIsoDate(scheduleEnd)) return empty;
  const length = daysBetween(today, scheduleEnd) + 1;
  if (length < 1) return empty;
  const holidays = new Set(calendar.holidays);
  const days: DayInfo[] = [];
  for (let i = 0; i < length; i += 1) {
    days.push(classifyDay(addDays(today, i), calendar, holidays, level));
  }
  return {
    period: { start: today, end: scheduleEnd },
    days,
    closureDates: days.filter((d) => d.kind === 'closure').map((d) => d.date),
    partialDates: days.filter((d) => d.kind === 'partial_grade').map((d) => d.date),
    dataLoadDate,
  };
}

export function kindOf(view: ScheduleView, date: IsoDate): DateKind | null {
  return view.days.find((d) => d.date === date)?.kind ?? null;
}

export function planInputOf(view: ScheduleView, calendar: PlannerCalendar, today: IsoDate): PlanInput {
  return {
    today,
    scheduleEnd: calendar.scheduleEnd,
    holidays: calendar.holidays,
    schoolClosures: view.closureDates,
  };
}

// closure 날을 날짜 순으로 훑어, 행사 이름이 같고 사이 날이 모두 holiday 면 한 줄로 묶는다.
export function closureLines(view: ScheduleView): string[] {
  const groups: Array<{ first: IsoDate; last: IsoDate; name: string; lastIndex: number }> = [];
  view.days.forEach((day, index) => {
    if (day.kind !== 'closure') return;
    const prev = groups[groups.length - 1];
    const bridged = prev !== undefined && view.days.slice(prev.lastIndex + 1, index).every((d) => d.kind === 'holiday');
    if (prev !== undefined && prev.name === day.eventName && bridged) {
      prev.last = day.date;
      prev.lastIndex = index;
    } else {
      groups.push({ first: day.date, last: day.date, name: day.eventName, lastIndex: index });
    }
  });
  return groups.map((g) => {
    const dates = g.first === g.last ? g.first : `${g.first} ~ ${g.last}`;
    return g.name === '' ? dates : `${dates} ${g.name}`;
  });
}

export function partialLines(view: ScheduleView): string[] {
  return view.days
    .filter((d) => d.kind === 'partial_grade')
    .map((d) => `${d.date}${d.eventName === '' ? '' : ` ${d.eventName}`}(${d.grades.join('·')}학년)`);
}

export function dataDateText(date: IsoDate | null): string {
  return date === null ? '자료 날짜를 확인하지 못했어요' : `NEIS 자료 ${date} 기준`;
}

export function dataLoadDateParam(date: IsoDate | null): string {
  return date ?? 'unknown';
}

const KIND_LABELS: Record<DateKind, string> = {
  closure: '학교 휴업일',
  holiday: '공휴일·주말',
  partial_grade: '일부 학년(계산에서 뺀 날)',
  workday: '수업일',
};

export function dateKindLabel(kind: DateKind): string {
  return KIND_LABELS[kind];
}

// 공휴일이 주말과 겹쳐도 「공휴일」 이다.
export function stripLabel(day: DayInfo, holidays: readonly IsoDate[]): string {
  switch (day.kind) {
    case 'holiday':
      return holidays.includes(day.date) ? '공휴일' : '주말';
    case 'closure':
      return '휴업';
    case 'partial_grade':
      return '일부 학년';
    case 'workday':
      return '수업';
  }
}
