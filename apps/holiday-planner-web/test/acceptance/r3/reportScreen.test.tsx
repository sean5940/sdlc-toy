import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createHttpPlannerApi } from '../../../src/api/plannerApi';
import type { IsoDate } from '../../../src/core/calendarDate';
import { validateReport } from '../../../src/core/validation';
import {
  toyVentureGoR304CalendarNextButton,
  toyVentureGoR304CalendarPrevButton,
  toyVentureGoR304DateCalendar,
  toyVentureGoR304DateHint,
  toyVentureGoR304DateKind,
  toyVentureGoR304DateRequired,
  toyVentureGoR304ReasonNotFit,
  toyVentureGoR304ReasonOther,
  toyVentureGoR304ReasonWrongSchedule,
  toyVentureGoR304ReportDone,
  toyVentureGoR304ReportSubmitButton,
  toyVentureGoR304SelectedDate,
} from '../../../src/ui/uxKeys';
import { createFakeApi, dateButton, el, expectPresent, openReport, submitDated, text } from './r3Helpers';

describe('신고 화면', () => {
  it('TC-toy-venture-go-r3-009 틀린 날짜 칸은 계산 기간 안 날짜만 받는다', async () => {
    const m = await openReport();

    expect(text(expectPresent(m.container, toyVentureGoR304ReasonWrongSchedule))).toBe('학사일정이 틀렸어요');
    expect(text(expectPresent(m.container, toyVentureGoR304ReasonNotFit))).toBe('추천이 우리 집과 맞지 않아요');
    expect(text(expectPresent(m.container, toyVentureGoR304ReasonOther))).toBe('기타');
    const calendar = expectPresent(m.container, toyVentureGoR304DateCalendar);
    expect(text(expectPresent(m.container, toyVentureGoR304DateHint))).toBe(
      '계산 기간 2027-05-01 ~ 2027-05-09 안에서 하루를 골라요',
    );
    expect(text(expectPresent(m.container, toyVentureGoR304SelectedDate))).toBe('아직 고르지 않았어요');
    expect(el(m.container, toyVentureGoR304DateKind)).toBeNull();

    // 날짜 버튼에는 data-ux-key 가 없어서 이전·다음 달 버튼과 이 속성으로 가른다.
    const dateButtons = Array.from(calendar.querySelectorAll('button')).filter(
      (button) => !button.hasAttribute('data-ux-key'),
    );
    const names = dateButtons.map((button) => button.getAttribute('aria-label') ?? button.textContent);
    expect(names).toEqual([
      '2027년 5월 1일',
      '2027년 5월 2일',
      '2027년 5월 3일',
      '2027년 5월 4일',
      '2027년 5월 5일',
      '2027년 5월 6일',
      '2027년 5월 7일',
      '2027년 5월 8일',
      '2027년 5월 9일',
    ]);
    expect(names).not.toContain('2027년 4월 30일');
    expect(names).not.toContain('2027년 5월 10일');
    const prev = expectPresent(m.container, toyVentureGoR304CalendarPrevButton) as HTMLButtonElement;
    const next = expectPresent(m.container, toyVentureGoR304CalendarNextButton) as HTMLButtonElement;
    expect(prev.disabled).toBe(true);
    expect(next.disabled).toBe(true);
  });

  it('TC-toy-venture-go-r3-010 고른 날짜와 종류가 신고에 실려 접수된다', async () => {
    const m = await openReport();
    await m.user.click(expectPresent(m.container, toyVentureGoR304ReasonWrongSchedule));
    await m.user.click(dateButton('2027-05-04', m.container));

    expect(dateButton('2027-05-04', m.container).getAttribute('aria-pressed')).toBe('true');
    expect(text(expectPresent(m.container, toyVentureGoR304SelectedDate))).toContain('2027-05-04');
    expect(text(expectPresent(m.container, toyVentureGoR304DateKind))).toBe('일부 학년(계산에서 뺀 날)');

    await m.user.click(expectPresent(m.container, toyVentureGoR304ReportSubmitButton));

    expect(m.api.calls.submitReport).toEqual([
      { reason: 'wrong_schedule', wrongDate: '2027-05-04', dateKind: 'partial_grade' },
    ]);
    await waitFor(() =>
      expect(text(expectPresent(m.container, toyVentureGoR304ReportDone))).toBe('신고가 접수됐어요'),
    );

    const requests: Array<{ url: string; method: string; body: string }> = [];
    const fetchImpl: typeof fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      requests.push({ url, method: init?.method ?? 'GET', body: String(init?.body ?? '') });
      return new Response('{}', { status: 201 });
    };
    const httpApi = createHttpPlannerApi({ fetchImpl });
    await httpApi.submitReport({ reason: 'wrong_schedule', wrongDate: '2027-05-04', dateKind: 'partial_grade' });

    expect(requests).toHaveLength(1);
    expect(requests[0]?.method).toBe('POST');
    expect(requests[0]?.url.endsWith('/api/reports')).toBe(true);
    expect(JSON.parse(requests[0]?.body ?? 'null')).toEqual({
      reason: 'wrong_schedule',
      wrong_date: '2027-05-04',
      date_kind: 'partial_grade',
    });
  });

  it('TC-toy-venture-go-r3-011 네 종류 날짜를 모두 신고할 수 있다', async () => {
    const api = createFakeApi();
    const dates: IsoDate[] = ['2027-05-03', '2027-05-05', '2027-05-04', '2027-05-07'];

    for (const d of dates) {
      const m = await openReport(2, undefined, { api });
      await submitDated(d, m);
      await waitFor(() => expectPresent(m.container, toyVentureGoR304ReportDone));
      m.unmount();
    }

    expect(api.calls.submitReport).toEqual([
      { reason: 'wrong_schedule', wrongDate: '2027-05-03', dateKind: 'closure' },
      { reason: 'wrong_schedule', wrongDate: '2027-05-05', dateKind: 'holiday' },
      { reason: 'wrong_schedule', wrongDate: '2027-05-04', dateKind: 'partial_grade' },
      { reason: 'wrong_schedule', wrongDate: '2027-05-07', dateKind: 'workday' },
    ]);
  });

  it('TC-toy-venture-go-r3-012 학사일정 사유는 날짜 없이 보내지 않는다', async () => {
    const m = await openReport();
    await m.user.click(expectPresent(m.container, toyVentureGoR304ReasonWrongSchedule));
    await m.user.click(expectPresent(m.container, toyVentureGoR304ReportSubmitButton));

    expect(m.api.calls.submitReport).toHaveLength(0);
    expect(text(expectPresent(m.container, toyVentureGoR304DateRequired))).toBe('틀린 날짜를 골라 주세요');
    const calendar = expectPresent(m.container, toyVentureGoR304DateCalendar);
    expect(calendar.contains(document.activeElement)).toBe(true);

    await m.user.click(expectPresent(m.container, toyVentureGoR304ReasonNotFit));
    await m.user.click(expectPresent(m.container, toyVentureGoR304ReportSubmitButton));

    expect(m.api.calls.submitReport).toEqual([{ reason: 'not_fit', wrongDate: null, dateKind: null }]);
    await waitFor(() =>
      expect(text(expectPresent(m.container, toyVentureGoR304ReportDone))).toBe('신고가 접수됐어요'),
    );
    expect(validateReport({ reason: 'wrong_schedule', wrongDate: null })).toEqual(['date_missing']);
    expect(validateReport({ reason: 'not_fit', wrongDate: null })).toEqual([]);
    expect(validateReport({ reason: null, wrongDate: '2027-05-04' })).toEqual(['reason_missing']);
    expect(validateReport({ reason: 'wrong_schedule', wrongDate: '2027-05-04' })).toEqual([]);
  });
});
