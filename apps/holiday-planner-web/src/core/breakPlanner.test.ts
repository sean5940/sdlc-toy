import { describe, expect, it } from 'vitest';
import { breakHints, closureEntries, dayKind, planBreak } from './breakPlanner';

// AC-006 자료: 2027-05-01(토) 기준, 05-03·05-04 휴업, 05-05 공휴일
const cal006 = {
  scheduleEnd: '2027-05-09',
  holidays: ['2027-05-05'],
  schoolClosures: ['2027-05-03', '2027-05-04'],
};
const today = '2027-05-01';

describe('planBreak', () => {
  it('TC-toy-venture-go-r2-006 연차 2일이면 토요일부터 어린이날까지 5일 연휴를 고른다', () => {
    expect(planBreak({ today, ...cal006, leaveDays: 2 })).toEqual({
      start: '2027-05-01',
      end: '2027-05-05',
      days: 5,
      leaveDates: ['2027-05-03', '2027-05-04'],
    });
  });

  it('TC-toy-venture-go-r2-007 연차 0일이면 연차 없이 쉬는 주말 이틀만 고른다', () => {
    expect(planBreak({ today, ...cal006, leaveDays: 0 })).toEqual({
      start: '2027-05-01',
      end: '2027-05-02',
      days: 2,
      leaveDates: [],
    });
  });

  it('TC-toy-venture-go-r2-008 연차 5일이어도 연휴 뒤 수업일은 포함하지 않는다', () => {
    expect(planBreak({ today, ...cal006, leaveDays: 5 })).toEqual({
      start: '2027-05-01',
      end: '2027-05-05',
      days: 5,
      leaveDates: ['2027-05-03', '2027-05-04'],
    });
    expect(dayKind('2027-05-06', { today, ...cal006 })).toBe('school');
  });

  it('TC-toy-venture-go-r2-010 일정 끝이 연휴 중간이면 그 날까지 잘라 4일을 고른다', () => {
    expect(planBreak({ today, ...cal006, scheduleEnd: '2027-05-04', leaveDays: 2 })).toEqual({
      start: '2027-05-01',
      end: '2027-05-04',
      days: 4,
      leaveDates: ['2027-05-03', '2027-05-04'],
    });
  });

  it('TC-toy-venture-go-r2-011 일정 끝이 오늘보다 앞서면 null 을 돌려준다', () => {
    expect(planBreak({ today, ...cal006, scheduleEnd: '2027-04-30', leaveDays: 2 })).toBeNull();
  });

  it('일정 끝이 null 이면 null 을 돌려준다', () => {
    expect(planBreak({ today, ...cal006, scheduleEnd: null, leaveDays: 2 })).toBeNull();
  });

  it('기간 안에 아이가 쉬는 날이 없으면 null 을 돌려준다', () => {
    // 2027-05-03(월)~05-07(금) 평일만 있는 기간
    expect(
      planBreak({
        today: '2027-05-03',
        scheduleEnd: '2027-05-07',
        holidays: [],
        schoolClosures: [],
        leaveDays: 3,
      }),
    ).toBeNull();
  });

  it('연차 1일이면 연휴 전체가 아니라 한도 안에서 가장 긴 앞부분 3일을 고른다', () => {
    expect(planBreak({ today, ...cal006, leaveDays: 1 })).toEqual({
      start: '2027-05-01',
      end: '2027-05-03',
      days: 3,
      leaveDates: ['2027-05-03'],
    });
  });

  it('연차가 음수이면 null 을 돌려준다', () => {
    expect(planBreak({ today, ...cal006, leaveDays: -1 })).toBeNull();
  });

  it('연차가 소수이면 내림해서 계산한다', () => {
    expect(planBreak({ today, ...cal006, leaveDays: 2.9 })?.days).toBe(5);
    expect(planBreak({ today, ...cal006, leaveDays: 1.9 })?.days).toBe(3);
  });

  it('오늘 형식이 틀리면 던지지 않고 null 을 돌려준다', () => {
    expect(planBreak({ today: '2027-5-1', ...cal006, leaveDays: 2 })).toBeNull();
  });

  it('연차 1일로 만들 수 있는 가장 긴 연휴가 둘이면 시작이 이른 쪽을 고른다', () => {
    // 05-01~05-03 (토일월 휴업) 과 05-08~05-10 (토일월 휴업) 은 연차 1일에 3일씩이다
    expect(
      planBreak({
        today,
        scheduleEnd: '2027-05-10',
        holidays: [],
        schoolClosures: ['2027-05-03', '2027-05-10'],
        leaveDays: 1,
      }),
    ).toEqual({ start: '2027-05-01', end: '2027-05-03', days: 3, leaveDates: ['2027-05-03'] });
  });
});

describe('dayKind', () => {
  const input = { today, ...cal006 };

  it('날짜 종류에 따라 공휴일·주말·휴업일·수업일을 돌려준다', () => {
    expect(dayKind('2027-05-05', input)).toBe('holiday');
    expect(dayKind('2027-05-02', input)).toBe('weekend');
    expect(dayKind('2027-05-03', input)).toBe('closure');
    expect(dayKind('2027-05-06', input)).toBe('school');
  });

  it('공휴일이 주말과 겹치면 공휴일로 돌려준다', () => {
    expect(dayKind('2027-05-01', { ...input, holidays: ['2027-05-01'] })).toBe('holiday');
  });

  it('휴업일이 주말과 겹치면 주말로 돌려준다', () => {
    expect(dayKind('2027-05-01', { ...input, schoolClosures: ['2027-05-01'] })).toBe('weekend');
  });
});

describe('breakHints', () => {
  it('아이가 3일 이상 쉬는 구간만 연차 필요일 수와 함께 돌려주고 2일 구간은 뺀다', () => {
    expect(breakHints({ today, ...cal006 })).toEqual([
      { start: '2027-05-01', end: '2027-05-05', days: 5, leaveNeeded: 2 },
    ]);
  });

  it('최소 일수를 2로 낮추면 2일 구간이 시작일 순으로 들어온다', () => {
    expect(breakHints({ today, ...cal006, minDays: 2 })).toEqual([
      { start: '2027-05-01', end: '2027-05-05', days: 5, leaveNeeded: 2 },
      { start: '2027-05-08', end: '2027-05-09', days: 2, leaveNeeded: 0 },
    ]);
  });

  it('일정 끝이 null 이거나 오늘보다 앞서면 빈 배열을 돌려준다', () => {
    expect(breakHints({ today, ...cal006, scheduleEnd: null })).toEqual([]);
    expect(breakHints({ today, ...cal006, scheduleEnd: '2027-04-30' })).toEqual([]);
  });
});

describe('closureEntries', () => {
  it('평일 휴업일이 5일 미만이면 날마다 휴업일 한 줄을 돌려준다', () => {
    expect(closureEntries({ today, ...cal006 })).toEqual([
      { kind: 'closure', date: '2027-05-03' },
      { kind: 'closure', date: '2027-05-04' },
    ]);
  });

  const summer = { today: '2027-07-20', scheduleEnd: '2027-08-10', holidays: [] };

  it('평일 휴업일 5일이 주말을 끼고 이어지면 방학 한 줄로 묶는다', () => {
    expect(
      closureEntries({
        ...summer,
        schoolClosures: ['2027-07-28', '2027-07-29', '2027-07-30', '2027-08-02', '2027-08-03'],
      }),
    ).toEqual([{ kind: 'vacation', start: '2027-07-28', end: '2027-08-03' }]);
  });

  it('수업일이 사이에 끼면 묶음이 끊겨 휴업일 줄로 남는다', () => {
    expect(
      closureEntries({
        ...summer,
        schoolClosures: ['2027-07-26', '2027-07-27', '2027-07-28', '2027-07-30', '2027-08-02', '2027-08-03'],
      }),
    ).toHaveLength(6);
  });

  it('방학 앞뒤에 겹친 주말 휴업일은 줄을 만들지 않고 방학 시작·끝도 되지 않는다', () => {
    expect(
      closureEntries({
        ...summer,
        schoolClosures: [
          '2027-07-24',
          '2027-07-26',
          '2027-07-27',
          '2027-07-28',
          '2027-07-29',
          '2027-07-30',
          '2027-07-31',
        ],
      }),
    ).toEqual([{ kind: 'vacation', start: '2027-07-26', end: '2027-07-30' }]);
  });

  it('계산 기간 밖 휴업일은 돌려주지 않는다', () => {
    expect(closureEntries({ today, ...cal006, scheduleEnd: '2027-05-03' })).toEqual([
      { kind: 'closure', date: '2027-05-03' },
    ]);
    expect(closureEntries({ today, ...cal006, scheduleEnd: null })).toEqual([]);
  });
});
