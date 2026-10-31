import { describe, expect, it } from 'vitest';
import { dayKind, planBreak } from '../../src/core/breakPlanner';
import { toyVentureGoR202BreakRange, toyVentureGoR202LeaveDates, toyVentureGoR202LeaveUsed } from '../../src/ui/uxKeys';
import { attempt, cal006, el, expectPresent, openResult, text, today } from './acceptanceHelpers';

const input006 = {
  today,
  scheduleEnd: cal006.scheduleEnd,
  holidays: cal006.holidays,
  schoolClosures: cal006.schoolClosures,
};

describe('연휴 구간 계산', () => {
  it('TC-toy-venture-go-r2-006 연차 2일로 휴업일 둘을 이어 5일 구간이 나온다', async () => {
    expect(attempt(() => planBreak({ ...input006, leaveDays: 2 }))).toEqual({
      start: '2027-05-01',
      end: '2027-05-05',
      days: 5,
      leaveDates: ['2027-05-03', '2027-05-04'],
    });

    const { container } = await openResult(2);
    const range = text(expectPresent(container, toyVentureGoR202BreakRange));
    expect(range).toContain('2027-05-01');
    expect(range).toContain('2027-05-05');
    expect(range).toContain('5일');
  });

  it('TC-toy-venture-go-r2-007 연차 0일이면 길이가 같은 구간 가운데 이른 구간이 나온다', async () => {
    expect(attempt(() => planBreak({ ...input006, leaveDays: 0 }))).toEqual({
      start: '2027-05-01',
      end: '2027-05-02',
      days: 2,
      leaveDates: [],
    });

    const { container } = await openResult(0);
    const range = text(expectPresent(container, toyVentureGoR202BreakRange));
    expect(range).toContain('2027-05-01 ~ 2027-05-02');
    expect(range).toContain('2일');
    expect(range).not.toContain('2027-05-08');
    expect(text(el(container, toyVentureGoR202LeaveDates))).not.toMatch(/2027-/);
  });

  it('TC-toy-venture-go-r2-008 수업일에는 연차를 쓰지 않는다', async () => {
    expect(attempt(() => planBreak({ ...input006, leaveDays: 5 }))).toEqual({
      start: '2027-05-01',
      end: '2027-05-05',
      days: 5,
      leaveDates: ['2027-05-03', '2027-05-04'],
    });

    const { container } = await openResult(5);
    expect(text(expectPresent(container, toyVentureGoR202LeaveUsed))).toBe('연차 2일 사용');
    // 요소가 없으면 빈 문구로 부정형 단언이 그냥 지나므로 존재를 먼저 단언한다.
    const leaveDates = text(expectPresent(container, toyVentureGoR202LeaveDates));
    expect(leaveDates).not.toContain('2027-05-06');
    expect(leaveDates).not.toContain('2027-05-07');
    expect(attempt(() => dayKind('2027-05-06', input006))).toBe('school');
  });
});
