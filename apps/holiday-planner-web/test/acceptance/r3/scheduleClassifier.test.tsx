import { describe, expect, it } from 'vitest';
import type { IsoDate } from '../../../src/core/calendarDate';
import {
  classifySchedule,
  dateKindLabel,
  isPartialGradeRow,
  kindOf,
} from '../../../src/core/scheduleClassifier';
import { toyVentureGoR304DateKind } from '../../../src/ui/uxKeys';
import { calA, calB, dateButton, expectPresent, openReport, rowsA, text, today } from './r3Helpers';

describe('날짜 종류 분류', () => {
  it('TC-toy-venture-go-r3-001 시험 자료 A 의 날짜 종류가 규칙대로 정해진다', async () => {
    const view = classifySchedule({ today, calendar: calA, level: 'elementary' });

    expect(view.days).toHaveLength(9);
    expect(view.days.map((day) => day.kind)).toEqual([
      'holiday',
      'holiday',
      'closure',
      'partial_grade',
      'holiday',
      'workday',
      'workday',
      'holiday',
      'holiday',
    ]);
    expect(kindOf(view, '2027-05-06')).toBe('workday');
    expect(kindOf(view, '2027-05-10')).toBeNull();
    expect(isPartialGradeRow(rowsA[3]!, 'elementary')).toBe(true);
    expect(isPartialGradeRow(rowsA[2]!, 'elementary')).toBe(false);
    expect(isPartialGradeRow(rowsA[5]!, 'elementary')).toBe(false);

    const m = await openReport();
    const dates: IsoDate[] = [
      '2027-05-01',
      '2027-05-02',
      '2027-05-03',
      '2027-05-04',
      '2027-05-05',
      '2027-05-06',
      '2027-05-07',
      '2027-05-08',
      '2027-05-09',
    ];
    const shown: string[] = [];
    for (const d of dates) {
      await m.user.click(dateButton(d, m.container));
      shown.push(text(expectPresent(m.container, toyVentureGoR304DateKind)));
    }

    expect(shown).toEqual([
      '공휴일·주말',
      '공휴일·주말',
      '학교 휴업일',
      '일부 학년(계산에서 뺀 날)',
      '공휴일·주말',
      '수업일',
      '수업일',
      '공휴일·주말',
      '공휴일·주말',
    ]);
    expect(shown).toEqual(view.days.map((day) => dateKindLabel(day.kind)));
  });

  it('TC-toy-venture-go-r3-002 학교 행 구분이 「공휴일」 인 평일은 학교 휴업일이다', async () => {
    const view = classifySchedule({ today, calendar: calB, level: 'elementary' });

    expect(kindOf(view, '2027-05-04')).toBe('closure');
    expect(view.closureDates).toEqual(['2027-05-03', '2027-05-04']);
    expect(view.partialDates).toEqual([]);

    const m = await openReport(2, calB);
    await m.user.click(dateButton('2027-05-04', m.container));

    expect(text(expectPresent(m.container, toyVentureGoR304DateKind))).toBe('학교 휴업일');
  });
});
