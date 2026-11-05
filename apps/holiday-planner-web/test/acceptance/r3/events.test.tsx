import { waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { currentPath } from '../../../src/ui/MemoryPlannerApp';
import { dataLoadDateParam } from '../../../src/core/scheduleClassifier';
import {
  toyVentureGoR302ReportLink,
  toyVentureGoR304BackToResultLink,
  toyVentureGoR304ReasonNotFit,
  toyVentureGoR304ReportDone,
  toyVentureGoR304ReportSubmitButton,
} from '../../../src/ui/uxKeys';
import {
  calA,
  calD,
  createFakeApi,
  deferred,
  expectPresent,
  leakStrings,
  openReport,
  openResult,
  submitDated,
  type Mounted,
} from './r3Helpers';

function reportEventNames(m: Mounted): string[] {
  return m.transport.sent
    .map((event) => event.name)
    .filter((name) => name !== 'school_select_view' && name !== 'plan_calculated');
}

function expectNoLeak(m: Mounted): void {
  for (const event of m.transport.sent) {
    const params = JSON.stringify(event.params);
    for (const leak of leakStrings) {
      expect(params).not.toContain(leak);
    }
  }
}

describe('새 이벤트 매개변수', () => {
  it('TC-toy-venture-go-r3-017 plan_calculated 에 새 매개변수가 실린다', async () => {
    const m = await openResult(2, calA, { consent: 'granted' });
    await m.user.click(expectPresent(m.container, toyVentureGoR302ReportLink));
    await waitFor(() => expect(currentPath()).toBe('/report'));
    await m.user.click(expectPresent(m.container, toyVentureGoR304BackToResultLink));
    await waitFor(() => expect(currentPath()).toBe('/result'));

    const calculated = m.transport.sent.filter((event) => event.name === 'plan_calculated');
    expect(calculated).toHaveLength(1);
    expect(calculated[0]?.params).toEqual({
      region_code: 'B10',
      school_level: 'elementary',
      leave_days: 2,
      max_streak_days: 3,
      closure_days: 1,
      partial_grade_days: 1,
      data_load_date: '2027-04-28',
    });
    const params = JSON.stringify(calculated[0]?.params);
    for (const leak of leakStrings) {
      expect(params).not.toContain(leak);
    }
    expect(calculated[0]?.pageLocation).toBe('https://test.local/result');
  });

  it('TC-toy-venture-go-r3-018 날짜를 고른 신고에만 schedule_report_submit 이 나간다', async () => {
    const gate = deferred<void>();
    const api = createFakeApi({ submitReport: () => gate.promise });

    // (가) 신고 화면에 들어갔다가 보내지 않고 돌아온다
    const m = await openReport(2, calA, { api, consent: 'granted' });
    await m.user.click(expectPresent(m.container, toyVentureGoR304BackToResultLink));
    await waitFor(() => expect(currentPath()).toBe('/result'));
    expect(reportEventNames(m)).toEqual(['schedule_report_click']);

    // (나) 날짜를 골라 보낸다. 응답이 오기 전에는 접수 이벤트가 없다
    await m.user.click(expectPresent(m.container, toyVentureGoR302ReportLink));
    await waitFor(() => expect(currentPath()).toBe('/report'));
    await submitDated('2027-05-04', m);
    await waitFor(() => expect(api.calls.submitReport).toHaveLength(1));
    expect(reportEventNames(m)).not.toContain('schedule_report_submit');
    gate.resolve();
    await waitFor(() => expectPresent(m.container, toyVentureGoR304ReportDone));
    expect(reportEventNames(m)).toEqual(['schedule_report_click', 'schedule_report_click', 'schedule_report_submit']);
    const submitted = m.transport.sent.find((event) => event.name === 'schedule_report_submit');
    expect(submitted?.params).toEqual({
      wrong_date: '2027-05-04',
      date_kind: 'partial_grade',
      region_code: 'B10',
      data_load_date: '2027-04-28',
    });
    expectNoLeak(m);
    m.unmount();

    // (다) 새로 그린 화면에서 날짜 없이 사유만 골라 보낸다
    const other = await openReport(2, calA, { consent: 'granted' });
    await other.user.click(expectPresent(other.container, toyVentureGoR304ReasonNotFit));
    await other.user.click(expectPresent(other.container, toyVentureGoR304ReportSubmitButton));
    await waitFor(() => expectPresent(other.container, toyVentureGoR304ReportDone));
    expect(other.transport.sent.filter((event) => event.name === 'schedule_report_click')).toHaveLength(1);
    expect(other.transport.sent.filter((event) => event.name === 'schedule_report_submit')).toHaveLength(0);
    expectNoLeak(other);
  });

  it('TC-toy-venture-go-r3-019 자료 날짜를 모르면 unknown 이 실린다', async () => {
    const m = await openResult(2, calD, { consent: 'granted' });

    const calculated = m.transport.sent.filter((event) => event.name === 'plan_calculated');
    expect(calculated).toHaveLength(1);
    expect(calculated[0]?.params.data_load_date).toBe('unknown');
    expect(dataLoadDateParam(null)).toBe('unknown');
    expect(dataLoadDateParam('2027-04-28')).toBe('2027-04-28');
  });
});
