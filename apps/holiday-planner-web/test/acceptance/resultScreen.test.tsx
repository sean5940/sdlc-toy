import { describe, expect, it } from 'vitest';
import { planBreak } from '../../src/core/breakPlanner';
import {
  toyVentureGoR302BreakRange,
  toyVentureGoR302LeaveDates,
  toyVentureGoR302LeaveUsed,
  toyVentureGoR302ReportLink,
  toyVentureGoR302ResultEmpty,
  toyVentureGoR302SchoolNotice,
  toyVentureGoR302UnpublishedNote,
} from '../../src/ui/uxKeys';
import { attempt, cal010, cal011, el, expectPresent, openResult, text, today } from './acceptanceHelpers';

describe('결과 화면', () => {
  it('TC-toy-venture-go-r2-009 결과 화면에 구간·연차 날짜·쓴 일수가 함께 보인다', async () => {
    const { container } = await openResult(2);

    expect(text(expectPresent(container, toyVentureGoR302BreakRange))).toBe('2027-05-01 ~ 2027-05-05, 5일');
    expect(text(expectPresent(container, toyVentureGoR302LeaveDates))).toBe('2027-05-03, 2027-05-04');
    expect(text(expectPresent(container, toyVentureGoR302LeaveUsed))).toBe('연차 2일 사용');
  });

  it('TC-toy-venture-go-r2-010 학사일정이 없는 날짜는 미공개로 표시하고 계산에서 뺀다', async () => {
    expect(attempt(() => planBreak({ today, ...cal010, leaveDays: 2 }))).toEqual({
      start: '2027-05-01',
      end: '2027-05-04',
      days: 4,
      leaveDates: ['2027-05-03', '2027-05-04'],
    });

    const { container } = await openResult(2, cal010);
    const range = text(expectPresent(container, toyVentureGoR302BreakRange));
    const note = text(expectPresent(container, toyVentureGoR302UnpublishedNote));
    expect(note).toContain('2027-05-05');
    expect(note).toContain('학사일정 미공개');
    expect(range).not.toContain('2027-05-05');
  });

  it('TC-toy-venture-go-r2-011 계산할 학사일정이 없으면 빈 결과 안내가 보인다', async () => {
    expect(attempt(() => planBreak({ today, ...cal011, leaveDays: 2 }))).toBeNull();

    const { container } = await openResult(2, cal011);
    expect(text(expectPresent(container, toyVentureGoR302ResultEmpty))).toBe(
      '이 학교의 다음 학사일정이 아직 공개되지 않았어요',
    );
    expect(el(container, toyVentureGoR302LeaveDates)).toBeNull();
    expect(el(container, toyVentureGoR302BreakRange)).toBeNull();
  });

  it('TC-toy-venture-go-r2-012 결과 화면에 공지 확인 안내와 신고 링크가 있다', async () => {
    const { container } = await openResult(2);

    expect(text(expectPresent(container, toyVentureGoR302SchoolNotice))).toBe('학교 공지로 날짜를 확인하세요');
    expect(text(expectPresent(container, toyVentureGoR302ReportLink))).toBe('학사일정 오류 신고');
  });
});
