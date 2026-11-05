import { describe, expect, it } from 'vitest';
import { calendarFromJson } from './plannerCalendar';

const valid = {
  scheduleEnd: '2027-05-09',
  schoolClosures: ['2027-05-04', '2027-05-03'],
  holidays: ['2027-05-05'],
};

describe('calendarFromJson', () => {
  it('정상 입력은 날짜 목록의 입력 순서를 그대로 둔다', () => {
    expect(calendarFromJson(valid)).toEqual(valid);
  });

  it('scheduleEnd 가 null 이면 null 로 읽는다', () => {
    expect(calendarFromJson({ ...valid, scheduleEnd: null }).scheduleEnd).toBeNull();
  });

  it('scheduleEnd 키가 없어도 null 로 읽는다', () => {
    const withoutEnd: Record<string, unknown> = { ...valid };
    delete withoutEnd.scheduleEnd;
    expect(calendarFromJson(withoutEnd).scheduleEnd).toBeNull();
  });

  it('입력 객체의 배열을 바꾸지 않고 사본을 돌려준다', () => {
    const input = { ...valid, holidays: ['2027-05-05'] };
    const result = calendarFromJson(input);
    result.holidays.push('2027-05-06');
    expect(input.holidays).toEqual(['2027-05-05']);
  });

  it('holidays 가 배열이 아니면 Error 를 던진다', () => {
    expect(() => calendarFromJson({ ...valid, holidays: '2027-05-05' })).toThrow(Error);
  });

  it('날짜 형식이 틀린 문자열이 하나라도 있으면 Error 를 던진다', () => {
    expect(() => calendarFromJson({ ...valid, schoolClosures: ['2027-05-03', '2027-5-4'] })).toThrow(Error);
    expect(() => calendarFromJson({ ...valid, scheduleEnd: '2027-02-30' })).toThrow(Error);
  });

  it('null 이나 배열이면 Error 를 던진다', () => {
    expect(() => calendarFromJson(null)).toThrow(Error);
    expect(() => calendarFromJson([])).toThrow(Error);
  });

  describe('scheduleRows', () => {
    const row = {
      date: '2027-05-04',
      category: '휴업일',
      eventName: null,
      grades: ['Y', 'N', null, '*', 'N', 'N'],
      loadedAt: '20270428101500',
    };

    it('scheduleRows 가 있으면 행을 사본으로 돌려주고 입력을 바꾸지 않는다', () => {
      const input = { ...valid, scheduleRows: [{ ...row, grades: [...row.grades] }] };
      const result = calendarFromJson(input);
      expect(result.scheduleRows).toEqual([row]);
      result.scheduleRows![0]!.grades.push('Y');
      expect(input.scheduleRows[0]!.grades).toEqual(row.grades);
    });

    it('scheduleRows 키가 없으면 결과에도 그 키를 두지 않는다', () => {
      expect('scheduleRows' in calendarFromJson(valid)).toBe(false);
    });

    it('scheduleRows 가 배열이 아니거나 행의 날짜·칸 꼴이 틀리면 Error 를 던진다', () => {
      expect(() => calendarFromJson({ ...valid, scheduleRows: null })).toThrow(Error);
      expect(() => calendarFromJson({ ...valid, scheduleRows: [{ ...row, date: '2027-5-4' }] })).toThrow(Error);
      expect(() => calendarFromJson({ ...valid, scheduleRows: [{ ...row, grades: 'YYYYYY' }] })).toThrow(Error);
      expect(() => calendarFromJson({ ...valid, scheduleRows: [{ ...row, loadedAt: 20270428 }] })).toThrow(Error);
    });
  });
});
