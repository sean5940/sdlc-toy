import { describe, expect, it } from 'vitest';
import { classifySchedule, closureLines } from './scheduleClassifier';
import { validateReport } from './validation';

// 인터페이스 스텁이 아직 분류·목록·검사를 하지 않는지 확인하는 임시 시험이다.
// 분류를 구현하는 task 가 이 파일을 지운다.

const view = classifySchedule({
  today: '2027-05-01',
  calendar: { scheduleEnd: '2027-05-09', schoolClosures: [], holidays: [] },
  level: 'elementary',
});

describe('인터페이스 스텁', () => {
  it('계산 기간이 있는 달력을 분류해도 날짜 목록이 비어 있다', () => {
    expect(view.days).toEqual([]);
  });

  it('분류 결과로 휴업일 줄을 만들면 빈 목록이 나온다', () => {
    expect(closureLines(view)).toEqual([]);
  });

  it('사유와 날짜가 모두 없는 신고를 검사해도 문제 목록이 비어 있다', () => {
    expect(validateReport({ reason: null, wrongDate: null })).toEqual([]);
  });
});
