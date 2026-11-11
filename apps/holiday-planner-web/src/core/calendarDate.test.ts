import { describe, expect, it } from 'vitest';
import {
  addDays,
  daysBetween,
  formatKoreanDateLabel,
  formatKoreanMonth,
  isIsoDate,
  isWeekend,
  koreanWeekdayName,
  koreanWeekdayShort,
  monthsInPeriod,
  todayInSeoul,
  weekdayOf,
} from './calendarDate';

describe('isIsoDate', () => {
  it('실재하는 윤년 날짜는 true 를 돌려준다', () => {
    expect(isIsoDate('2028-02-29')).toBe(true);
  });

  it('윤년이 아닌 해의 2월 29일은 false 를 돌려준다', () => {
    expect(isIsoDate('2027-02-29')).toBe(false);
  });

  it('달력에 없는 날짜와 형식이 틀린 문자열은 false 를 돌려준다', () => {
    expect(isIsoDate('2027-02-30')).toBe(false);
    expect(isIsoDate('2027-13-01')).toBe(false);
    expect(isIsoDate('2027-5-1')).toBe(false);
    expect(isIsoDate('')).toBe(false);
  });
});

describe('addDays', () => {
  it('윤년 2월 28일에 하루를 더하면 2월 29일이 된다', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });

  it('월말에 하루를 더하면 다음 달 1일이 된다', () => {
    expect(addDays('2027-04-30', 1)).toBe('2027-05-01');
  });

  it('연말에 하루를 더하면 다음 해 1월 1일이 된다', () => {
    expect(addDays('2027-12-31', 1)).toBe('2028-01-01');
  });

  it('음수를 더하면 연초에서 전해 12월 31일로 거슬러 간다', () => {
    expect(addDays('2028-01-01', -1)).toBe('2027-12-31');
  });

  it('형식이 틀린 날짜는 빈 문자열을 돌려주고 던지지 않는다', () => {
    expect(addDays('2027-02-30', 1)).toBe('');
  });

  it('Date 표현 범위를 넘는 큰 수를 더하면 빈 문자열을 돌려주고 던지지 않는다', () => {
    expect(addDays('2027-05-01', 1e12)).toBe('');
  });
});

describe('daysBetween', () => {
  it('나중 날짜가 뒤에 오면 양수를 돌려준다', () => {
    expect(daysBetween('2027-05-01', '2027-05-09')).toBe(8);
  });

  it('나중 날짜가 앞에 오면 음수를 돌려준다', () => {
    expect(daysBetween('2027-05-09', '2027-05-01')).toBe(-8);
  });

  it('형식이 틀린 날짜가 끼면 NaN 을 돌려준다', () => {
    expect(daysBetween('abc', '2027-05-01')).toBeNaN();
  });
});

describe('요일', () => {
  it('2027-05-01 은 토요일(6), 2027-05-02 는 일요일(0)이다', () => {
    expect(weekdayOf('2027-05-01')).toBe(6);
    expect(weekdayOf('2027-05-02')).toBe(0);
  });

  it('토요일과 일요일만 주말이고 월요일은 주말이 아니다', () => {
    expect(isWeekend('2027-05-01')).toBe(true);
    expect(isWeekend('2027-05-02')).toBe(true);
    expect(isWeekend('2027-05-03')).toBe(false);
  });

  it('2027-05-03 의 한글 요일은 월 과 월요일이다', () => {
    expect(koreanWeekdayShort('2027-05-03')).toBe('월');
    expect(koreanWeekdayName('2027-05-03')).toBe('월요일');
  });

  it('형식이 틀린 날짜는 NaN 요일, 주말 아님, 빈 한글 요일을 돌려준다', () => {
    expect(weekdayOf('2027-02-30')).toBeNaN();
    expect(isWeekend('2027-02-30')).toBe(false);
    expect(koreanWeekdayShort('2027-02-30')).toBe('');
    expect(koreanWeekdayName('2027-02-30')).toBe('');
  });
});

describe('todayInSeoul', () => {
  it('UTC 15시 정각은 서울 다음 날 자정이라 다음 날짜를 돌려준다', () => {
    expect(todayInSeoul(new Date('2027-04-30T15:00:00Z'))).toBe('2027-05-01');
  });

  it('UTC 14시 59분 59초는 서울 아직 같은 날이라 그날 날짜를 돌려준다', () => {
    expect(todayInSeoul(new Date('2027-04-30T14:59:59Z'))).toBe('2027-04-30');
  });

  it('잘못된 Date 를 받으면 빈 문자열을 돌려주고 던지지 않는다', () => {
    expect(todayInSeoul(new Date(NaN))).toBe('');
  });
});

describe('formatKoreanDateLabel', () => {
  it('formatKoreanDateLabel 은 월과 일을 0 없이 쓴다', () => {
    expect(formatKoreanDateLabel('2027-05-04')).toBe('2027년 5월 4일');
    expect(formatKoreanDateLabel('2027-12-31')).toBe('2027년 12월 31일');
  });

  it('formatKoreanDateLabel 은 형식이 틀린 날짜에 빈 문자열을 돌려준다', () => {
    expect(formatKoreanDateLabel('2027-02-30')).toBe('');
    expect(formatKoreanDateLabel('2027-5-4')).toBe('');
    expect(formatKoreanDateLabel('')).toBe('');
  });
});

describe('formatKoreanMonth', () => {
  it('formatKoreanMonth 는 연과 월을 쓴다', () => {
    expect(formatKoreanMonth(2027, 5)).toBe('2027년 5월');
  });
});

describe('monthsInPeriod', () => {
  it('monthsInPeriod 는 한 달 안 기간에 달 하나를 돌려준다', () => {
    expect(monthsInPeriod('2027-05-01', '2027-05-31')).toEqual([{ year: 2027, month: 5 }]);
  });

  it('monthsInPeriod 는 해를 넘기는 기간의 달을 순서대로 돌려준다', () => {
    expect(monthsInPeriod('2027-11-20', '2028-02-03')).toEqual([
      { year: 2027, month: 11 },
      { year: 2027, month: 12 },
      { year: 2028, month: 1 },
      { year: 2028, month: 2 },
    ]);
  });

  it('monthsInPeriod 는 끝이 시작보다 앞서거나 형식이 틀리면 빈 배열을 돌려준다', () => {
    expect(monthsInPeriod('2027-05-09', '2027-05-01')).toEqual([]);
    expect(monthsInPeriod('abc', '2027-05-01')).toEqual([]);
    expect(monthsInPeriod('2027-05-01', '2027-02-30')).toEqual([]);
  });
});
