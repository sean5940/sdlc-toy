import { describe, expect, it } from 'vitest';
import { planBreak } from '../../../src/core/breakPlanner';
import type { PlannerCalendar } from '../../../src/core/plannerCalendar';
import {
  classifySchedule,
  closureLines,
  dataDateText,
  partialLines,
  planInputOf,
} from '../../../src/core/scheduleClassifier';
import {
  byUxKey,
  toyVentureGoR302BreakRange,
  toyVentureGoR302ClosureEmpty,
  toyVentureGoR302ClosureItem,
  toyVentureGoR302ClosureList,
  toyVentureGoR302DataDate,
  toyVentureGoR302DataDateUnknown,
  toyVentureGoR302LeaveDates,
  toyVentureGoR302LeaveUsed,
  toyVentureGoR302PartialItem,
  toyVentureGoR302PartialList,
  toyVentureGoR302SchoolNotice,
} from '../../../src/ui/uxKeys';
import { all, calA, calB, calC, calD, el, expectPresent, openResult, text, today } from './r3Helpers';

function viewOf(calendar: PlannerCalendar) {
  return classifySchedule({ today, calendar, level: 'elementary' });
}

describe('결과 화면', () => {
  it('TC-toy-venture-go-r3-003 일부 학년 날을 빼고 계산한 추천 구간이 나온다', async () => {
    const input = planInputOf(viewOf(calA), calA, today);

    expect(input.schoolClosures).toEqual(['2027-05-03']);
    expect(planBreak({ ...input, leaveDays: 2 })).toEqual({
      start: '2027-05-01',
      end: '2027-05-03',
      days: 3,
      leaveDates: ['2027-05-03'],
    });

    const m = await openResult(2);

    expect(text(expectPresent(m.container, toyVentureGoR302BreakRange))).toBe('2027-05-01 ~ 2027-05-03, 3일');
    const leaveDates = text(expectPresent(m.container, toyVentureGoR302LeaveDates));
    expect(leaveDates).toBe('2027-05-03');
    expect(leaveDates).not.toContain('2027-05-04');
    expect(leaveDates).not.toContain('2027-05-06');
    expect(text(expectPresent(m.container, toyVentureGoR302LeaveUsed))).toBe('연차 1일 사용');
  });

  it('TC-toy-venture-go-r3-004 학교 휴업일이 이어지면 연차로 이어 붙인다', async () => {
    const input = planInputOf(viewOf(calB), calB, today);

    expect(planBreak({ ...input, leaveDays: 2 })).toEqual({
      start: '2027-05-01',
      end: '2027-05-05',
      days: 5,
      leaveDates: ['2027-05-03', '2027-05-04'],
    });

    const m = await openResult(2, calB);

    expect(text(expectPresent(m.container, toyVentureGoR302BreakRange))).toBe('2027-05-01 ~ 2027-05-05, 5일');
    expect(text(expectPresent(m.container, toyVentureGoR302LeaveDates))).toBe('2027-05-03, 2027-05-04');
    expect(text(expectPresent(m.container, toyVentureGoR302LeaveUsed))).toBe('연차 2일 사용');
  });

  it('TC-toy-venture-go-r3-005 결과 화면에 두 목록이 나뉘어 보인다', async () => {
    const view = viewOf(calA);
    const m = await openResult(2);

    const closureList = expectPresent(m.container, toyVentureGoR302ClosureList);
    const closureItems = closureList.querySelectorAll(byUxKey(toyVentureGoR302ClosureItem));
    expect(closureItems).toHaveLength(1);
    expect(text(closureItems[0] ?? null)).toBe('2027-05-03 재량휴업일');
    expect(text(closureList)).toContain('계산에 넣은 학교 휴업일');

    const partialList = expectPresent(m.container, toyVentureGoR302PartialList);
    const partialItems = partialList.querySelectorAll(byUxKey(toyVentureGoR302PartialItem));
    expect(partialItems).toHaveLength(1);
    expect(text(partialItems[0] ?? null)).toBe('2027-05-04 학년 체험학습 휴업(1·2학년)');
    expect(text(partialList)).toContain('일부 학년만 쉬는 날(계산에서 뺌)');

    expect(text(closureList)).not.toContain('2027-05-06');
    expect(text(partialList)).not.toContain('2027-05-06');
    expect(el(m.container, toyVentureGoR302ClosureEmpty)).toBeNull();
    expect(closureLines(view)).toEqual(['2027-05-03 재량휴업일']);
    expect(partialLines(view)).toEqual(['2027-05-04 학년 체험학습 휴업(1·2학년)']);
  });

  it('TC-toy-venture-go-r3-006 계산 기간에 학교 휴업일이 없으면 없음 안내가 보인다', async () => {
    const m = await openResult(2, calC);

    expect(text(expectPresent(m.container, toyVentureGoR302ClosureEmpty))).toBe('계산 기간에 학교 휴업일이 없어요');
    expect(all(m.container, toyVentureGoR302ClosureList)).toHaveLength(0);
    expect(all(m.container, toyVentureGoR302PartialList)).toHaveLength(0);
    expect(all(m.container, toyVentureGoR302ClosureItem)).toHaveLength(0);
    expect(all(m.container, toyVentureGoR302PartialItem)).toHaveLength(0);
    expect(text(expectPresent(m.container, toyVentureGoR302BreakRange))).toBe('2027-05-01 ~ 2027-05-02, 2일');
  });

  it('TC-toy-venture-go-r3-007 자료 날짜와 공지 확인 안내가 보인다', async () => {
    const m = await openResult(2);

    expect(text(expectPresent(m.container, toyVentureGoR302DataDate))).toBe('NEIS 자료 2027-04-28 기준');
    expect(text(expectPresent(m.container, toyVentureGoR302SchoolNotice))).toBe('학교 공지로 날짜를 확인하세요');
    expect(el(m.container, toyVentureGoR302DataDateUnknown)).toBeNull();
    expect(viewOf(calA).dataLoadDate).toBe('2027-04-28');
    expect(dataDateText('2027-04-28')).toBe('NEIS 자료 2027-04-28 기준');
  });

  it('TC-toy-venture-go-r3-008 적재 시각이 없으면 확인 못 함 안내가 보인다', async () => {
    const unknown = '자료 날짜를 확인하지 못했어요';
    const legacyCalendar: PlannerCalendar = {
      scheduleEnd: '2027-05-09',
      schoolClosures: ['2027-05-03'],
      holidays: ['2027-05-05'],
    };

    const m = await openResult(2, calD);

    expect(text(expectPresent(m.container, toyVentureGoR302DataDateUnknown))).toBe(unknown);
    expect(el(m.container, toyVentureGoR302DataDate)).toBeNull();
    expect(m.container.textContent).not.toContain('NEIS 자료');
    m.unmount();

    const legacy = await openResult(2, legacyCalendar);

    expect(text(expectPresent(legacy.container, toyVentureGoR302DataDateUnknown))).toBe(unknown);
    expect(el(legacy.container, toyVentureGoR302DataDate)).toBeNull();
    expect(legacy.container.textContent).not.toContain('NEIS 자료');
    expect(viewOf(calD).dataLoadDate).toBeNull();
    expect(dataDateText(null)).toBe(unknown);
  });
});
