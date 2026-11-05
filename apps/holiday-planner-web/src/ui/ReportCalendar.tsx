'use client';

import { useState } from 'react';
import type React from 'react';
import { addDays, formatKoreanDateLabel, formatKoreanMonth, monthsInPeriod, weekdayOf } from '../core/calendarDate';
import type { IsoDate } from '../core/calendarDate';
import {
  toyVentureGoR304CalendarNextButton,
  toyVentureGoR304CalendarPrevButton,
  toyVentureGoR304DateCalendar,
  uxKey,
} from './uxKeys';

type Period = { start: IsoDate; end: IsoDate };

const weekdayHeads = ['일', '월', '화', '수', '목', '금', '토'];

const cellClass = 'flex h-11 min-w-0 items-center justify-center rounded-[4px] border border-secondary tabular-nums';

const monthButtonClass =
  'min-h-11 rounded-md border border-border bg-secondary px-3 text-secondary-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60';

function monthKey(date: IsoDate): string {
  return date.slice(0, 7);
}

// 그 달 1일부터 말일까지 날짜를 차례로 돌려준다.
function daysOfMonth(year: number, month: number): IsoDate[] {
  const first = `${year}-${String(month).padStart(2, '0')}-01`;
  const days: IsoDate[] = [];
  for (let d = first; monthKey(d) === monthKey(first); d = addDays(d, 1)) days.push(d);
  return days;
}

// 고른 날이 계산 기간 안이면 그 달부터, 아니면 계산 기간 첫 달부터 보인다.
function initialMonthIndex(months: Array<{ year: number; month: number }>, period: Period, selected: IsoDate | null): number {
  if (selected === null || selected < period.start || selected > period.end) return 0;
  return months.findIndex((m) => `${m.year}-${String(m.month).padStart(2, '0')}` === monthKey(selected));
}

export function ReportCalendar(props: {
  period: Period | null;
  selected: IsoDate | null;
  onSelect(date: IsoDate): void;
}): React.JSX.Element {
  const { period } = props;
  // 계산 기간이 없으면 고를 날이 없으니 날짜 칸 없이 달력 요소만 그린다.
  if (period === null) return <div {...uxKey(toyVentureGoR304DateCalendar)} role="group" tabIndex={-1} />;
  return <MonthGrid period={period} selected={props.selected} onSelect={props.onSelect} />;
}

function MonthGrid(props: { period: Period; selected: IsoDate | null; onSelect(date: IsoDate): void }): React.JSX.Element {
  const { period, selected, onSelect } = props;
  const months = monthsInPeriod(period.start, period.end);
  const [monthIndex, setMonthIndex] = useState(() => initialMonthIndex(months, period, selected));
  const { year, month } = months[monthIndex];
  const days = daysOfMonth(year, month);
  const leadingBlanks = weekdayOf(days[0]);

  return (
    <div {...uxKey(toyVentureGoR304DateCalendar)} role="group" tabIndex={-1} className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          {...uxKey(toyVentureGoR304CalendarPrevButton)}
          disabled={monthIndex === 0}
          onClick={() => setMonthIndex(monthIndex - 1)}
          className={monthButtonClass}
        >
          이전 달
        </button>
        <p className="font-bold tabular-nums">{formatKoreanMonth(year, month)}</p>
        <button
          type="button"
          {...uxKey(toyVentureGoR304CalendarNextButton)}
          disabled={monthIndex === months.length - 1}
          onClick={() => setMonthIndex(monthIndex + 1)}
          className={monthButtonClass}
        >
          다음 달
        </button>
      </div>
      <div className="grid min-w-0 grid-cols-7 gap-1">
        {weekdayHeads.map((head) => (
          <span key={head} aria-hidden="true" className="text-center text-sm text-muted-foreground">
            {head}
          </span>
        ))}
        {Array.from({ length: leadingBlanks }, (_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {days.map((date) => {
          const dayNumber = String(Number(date.slice(8)));
          if (date < period.start || date > period.end) {
            return (
              <span key={date} className={`${cellClass} text-muted-foreground line-through`}>
                {dayNumber}
              </span>
            );
          }
          const isSelected = selected === date;
          return (
            <button
              key={date}
              type="button"
              data-date={date}
              aria-label={formatKoreanDateLabel(date)}
              aria-pressed={isSelected}
              onClick={() => onSelect(date)}
              className={`${cellClass} focus-visible:ring-2 focus-visible:ring-ring ${
                isSelected ? 'bg-primary font-bold text-primary-foreground' : ''
              }`}
            >
              {dayNumber}
            </button>
          );
        })}
      </div>
    </div>
  );
}
