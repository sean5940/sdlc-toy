'use client';

import type React from 'react';
import type { BreakPlan } from '../core/breakPlanner';
import {
  addDays,
  daysBetween,
  formatKoreanMonth,
  isWeekend,
  koreanWeekdayShort,
  monthsInPeriod,
  weekdayOf,
} from '../core/calendarDate';
import type { IsoDate } from '../core/calendarDate';
import { stripLabel } from '../core/scheduleClassifier';
import type { DateKind, DayInfo } from '../core/scheduleClassifier';
import type { PlanResult } from './PlannerProvider';

// 추천 구간 앞뒤로 하루씩 더 그린다.
const stripPadDays = 1;

interface StripDay {
  date: IsoDate;
  kind: DateKind;
  label: string;
  isRed: boolean;
  inRange: boolean;
  isRangeStart: boolean;
}

// 계산 기간 밖 날은 분류 결과에 없어서 주말·공휴일이면 쉬는 날, 아니면 수업일로 본다.
function dayInfoOf(result: PlanResult, date: IsoDate): DayInfo {
  const known = result.view.days.find((d) => d.date === date);
  if (known !== undefined) return known;
  const off = isWeekend(date) || result.calendar.holidays.includes(date);
  return { date, kind: off ? 'holiday' : 'workday', eventName: '', grades: [] };
}

function planStrip(result: PlanResult, plan: BreakPlan): StripDay[] {
  const first = addDays(plan.start, -stripPadDays);
  const length = daysBetween(first, plan.end) + stripPadDays + 1;
  const days: StripDay[] = [];
  for (let i = 0; i < length; i += 1) {
    const date = addDays(first, i);
    const info = dayInfoOf(result, date);
    const kindLabel = stripLabel(info, result.calendar.holidays);
    days.push({
      date,
      kind: info.kind,
      label: plan.leaveDates.includes(date) ? '연차' : kindLabel,
      isRed: weekdayOf(date) === 0 || kindLabel === '공휴일' || info.kind === 'closure',
      inRange: date >= plan.start && date <= plan.end,
      isRangeStart: date === plan.start,
    });
  }
  return days;
}

// 띠 첫 칸과 끝 칸의 달. 같은 달이면 하나만, 다르면 처음과 끝 달을 잇는다.
function stripMonthCaption(plan: BreakPlan): string {
  const months = monthsInPeriod(addDays(plan.start, -stripPadDays), addDays(plan.end, stripPadDays)).map((m) =>
    formatKoreanMonth(m.year, m.month),
  );
  return months.length <= 1 ? (months[0] ?? '') : `${months[0]} ~ ${months[months.length - 1]}`;
}

function labelClass(label: string): string {
  if (label === '휴업') return 'text-xs font-bold text-destructive';
  if (label === '일부 학년') return 'text-xs leading-tight text-center';
  return 'text-xs';
}

function StripCell(props: { day: StripDay; rangeDays: number }): React.JSX.Element {
  const { day, rangeDays } = props;
  const partialBorder = day.kind === 'partial_grade' ? ' rounded-[4px] border border-dashed border-muted-foreground' : '';
  // 추천 구간 칸은 raised 면(bg-secondary)이다. 막대와 함께 면으로도 구간 밖 칸과 가른다.
  const rangeSurface = day.inRange ? ' rounded-[4px] bg-secondary' : '';
  return (
    <li
      data-date={day.date}
      className={`relative flex w-12 shrink-0 flex-col items-center gap-0.5 pb-7 text-sm${partialBorder}${rangeSurface}`}
    >
      <span className="text-muted-foreground">{koreanWeekdayShort(day.date)}</span>
      <span className={day.isRed ? 'text-lg font-bold tabular-nums text-destructive' : 'text-lg font-bold tabular-nums'}>
        {String(Number(day.date.slice(8)))}
      </span>
      <span className={labelClass(day.label)}>{day.label}</span>
      <span className={day.inRange ? 'h-1.5 w-full bg-primary' : 'h-1.5 w-full'} aria-hidden="true" />
      {day.isRangeStart ? (
        <span className="absolute bottom-0 left-0 whitespace-nowrap bg-primary px-1 text-xs font-bold text-primary-foreground">
          함께 쉬는 {rangeDays}일
        </span>
      ) : null}
    </li>
  );
}

export function DateStrip(props: { result: PlanResult; plan: BreakPlan }): React.JSX.Element {
  const { result, plan } = props;
  const days = planStrip(result, plan);
  return (
    <>
      <p className="text-sm text-muted-foreground tabular-nums">{stripMonthCaption(plan)}</p>
      <div
        role="region"
        aria-label="연휴 날짜 칸"
        tabIndex={0}
        className="min-w-0 max-w-full overflow-x-auto focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ol className="flex w-max gap-1">
          {days.map((day) => (
            <StripCell key={day.date} day={day} rangeDays={plan.days} />
          ))}
        </ol>
      </div>
    </>
  );
}
